import { Router, Response, Request } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin, createUserClient } from '../services/supabase.service.js';
import {
  createSandboxOrder,
  generatePaymentSignature,
  verifyPaymentSignature,
  recordSuccessfulPayment,
  chargePayment,
  refundPayment,
  getReceiptById,
  getSupportedPaymentMethods,
  transactions,
} from '../services/payment.service.js';
import { createPaymentOrderSchema, verifyPaymentSchema } from '../schemas/index.js';

const router = Router();

// 1. Supported payment methods, currencies & active promo codes
router.get('/methods', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: getSupportedPaymentMethods(),
  });
});

// 2. Full-stack direct charge endpoint (OmniPay multi-method processor)
router.post('/charge', async (req: Request, res: Response) => {
  try {
    const {
      customerEmail,
      studentName,
      rollNumber,
      invoiceId,
      subtotal,
      promoCode,
      discount,
      tax,
      amount,
      currency,
      method,
      details,
      simulateDecline,
    } = req.body;

    const result = chargePayment({
      customerEmail,
      studentName,
      rollNumber,
      subtotal,
      promoCode,
      discount,
      tax,
      amount,
      currency,
      method,
      details,
      simulateDecline,
    });

    // If an associated Supabase invoiceId was provided, update it to paid asynchronously
    if (invoiceId && invoiceId.length === 36) {
      try {
        await supabaseAdmin
          .from('fee_invoices')
          .update({ status: 'paid' })
          .eq('id', invoiceId);

        await supabaseAdmin.from('fee_payments').insert({
          invoice_id: invoiceId,
          amount: amount,
          payment_method: method,
          gateway_transaction_id: result.transaction.id,
          status: 'success',
          receipt_url: `/api/v1/fees/receipt/${result.transaction.id}`,
        });
      } catch (dbErr) {
        // Fallback gracefully in demo environments without blocking receipt generation
        console.warn('Database invoice update note:', dbErr);
      }
    }

    res.status(200).json({
      success: true,
      status: 'succeeded',
      message: 'Payment authorized and official university receipt generated.',
      transaction: result.transaction,
      receipt: result.receipt,
    });
  } catch (err: any) {
    const statusCode = err.status || (err.message.includes('declined') ? 402 : 400);
    res.status(statusCode).json({
      success: false,
      status: statusCode === 402 ? 'declined' : 'failed',
      error: err.message,
      code: err.code || 'PAYMENT_FAILED',
    });
  }
});

// 3. Fetch specific receipt by transaction ID or receipt number
router.get('/receipt/:id', (req: Request, res: Response) => {
  const tx = getReceiptById(req.params.id);
  if (!tx) {
    res.status(404).json({ success: false, error: 'Payment receipt not found' });
    return;
  }
  res.json({ success: true, data: { receipt: tx } });
});

// 4. 1-Click Refund endpoint (Admin only)
router.post('/refund', requireAuth, requireRole(['admin']), (_req: AuthenticatedRequest, res: Response) => {
  try {
    const { transactionId } = _req.body;
    if (!transactionId) {
      res.status(400).json({ success: false, error: 'Transaction ID is required for refund.' });
      return;
    }
    const refunded = refundPayment(transactionId);
    res.json({
      success: true,
      status: 'refunded',
      message: `Transaction ${transactionId} refunded successfully.`,
      transaction: refunded,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 5. List all transactions in ledger (Admin only)
router.get('/transactions', requireAuth, requireRole(['admin']), (_req: AuthenticatedRequest, res: Response) => {
  res.json({
    success: true,
    data: {
      transactions,
      count: transactions.length,
    },
  });
});

// 6. Get student's fee invoices (Protected)
router.get('/invoices', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const client = createUserClient(req.token!);

    const { data: invoices, error } = await client
      .from('fee_invoices')
      .select(`
        *,
        payments:fee_payments (*)
      `)
      .eq('student_id', user.id)
      .order('due_date', { ascending: false });

    if (error) throw error;

    res.json({ success: true, data: invoices || [] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. Create sandbox payment order (Legacy compatibility)
router.post('/create-order', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = createPaymentOrderSchema.parse(req.body);
    const user = req.user!;
    const client = createUserClient(req.token!);

    // Verify invoice exists and belongs to user
    const { data: invoice, error: invErr } = await client
      .from('fee_invoices')
      .select('*')
      .eq('id', parsed.invoiceId)
      .eq('student_id', user.id)
      .single();

    if (invErr || !invoice) {
      res.status(404).json({ success: false, error: 'Invoice not found or unauthorized' });
      return;
    }

    if (invoice.status === 'paid') {
      res.status(400).json({ success: false, error: 'Invoice is already fully paid' });
      return;
    }

    const order = createSandboxOrder(invoice.id, Number(invoice.amount));

    // Provide mock transaction signature token for sandbox simulation
    const mockPaymentId = `pay_mock_${Date.now()}`;
    const mockSignature = generatePaymentSignature(order.orderId, mockPaymentId);

    res.json({
      success: true,
      data: {
        order,
        sandbox: {
          mockPaymentId,
          mockSignature,
        },
      },
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// 8. Verify payment and generate official receipt (Legacy compatibility)
router.post('/verify-payment', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = verifyPaymentSchema.parse(req.body);
    const user = req.user!;

    // 1. Verify signature
    const isValid = verifyPaymentSignature(parsed.orderId, parsed.paymentId, parsed.signature);
    if (!isValid) {
      res.status(400).json({
        success: false,
        error: 'Invalid payment signature. Transaction rejected.',
      });
      return;
    }

    // 2. Fetch target invoice
    const { data: invoice, error: invErr } = await supabaseAdmin
      .from('fee_invoices')
      .select('*')
      .eq('id', parsed.invoiceId)
      .eq('student_id', user.id)
      .single();

    if (invErr || !invoice) {
      res.status(404).json({ success: false, error: 'Invoice record not found' });
      return;
    }

    // 3. Record in payment ledger (idempotent)
    const receipt = recordSuccessfulPayment(
      parsed.orderId,
      parsed.paymentId,
      invoice.id,
      Number(invoice.amount),
      parsed.signature
    );

    // 4. Update database tables
    await supabaseAdmin.from('fee_payments').insert({
      invoice_id: invoice.id,
      amount: invoice.amount,
      payment_method: 'sandbox_gateway',
      gateway_transaction_id: parsed.paymentId,
      status: 'success',
      receipt_url: `/api/v1/fees/receipts/${receipt.receiptId}`,
    });

    await supabaseAdmin
      .from('fee_invoices')
      .update({ status: 'paid' })
      .eq('id', invoice.id);

    // 5. Notify student
    await supabaseAdmin.from('notifications').insert({
      user_id: user.id,
      title: 'Fee Payment Successful',
      message: `Your payment of INR ${invoice.amount} for "${invoice.title}" was verified and credited.`,
      type: 'payment',
      is_read: false,
      link: '/fees',
    });

    res.json({
      success: true,
      message: 'Payment verified and invoice updated successfully',
      data: {
        receipt,
        invoiceId: invoice.id,
        status: 'paid',
      },
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

export default router;
