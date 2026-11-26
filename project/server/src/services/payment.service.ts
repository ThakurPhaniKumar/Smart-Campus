import crypto from 'crypto';
import { env } from '../config/env.js';

export interface PaymentOrder {
  orderId: string;
  invoiceId: string;
  amount: number;
  currency: string;
  status: 'created' | 'paid' | 'failed';
  createdAt: string;
}

export interface PaymentReceipt {
  receiptId: string;
  orderId: string;
  paymentId: string;
  invoiceId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paidAt: string;
  verified: boolean;
  signature: string;
}

export interface TransactionRecord {
  id: string;
  receiptNo: string;
  authCode: string;
  customerEmail: string;
  studentName?: string;
  rollNumber?: string;
  subtotal: number;
  promoCode?: string | null;
  discount: number;
  tax: number;
  amount: number;
  currency: string;
  method: string;
  summary: string;
  status: 'succeeded' | 'refunded' | 'declined';
  createdAt: string;
  details?: Record<string, any>;
}

// In-memory ledger for sandbox idempotency check
const processedTransactions = new Set<string>();

// Full transaction ledger seeded with realistic historical data
export const transactions: TransactionRecord[] = [
  {
    id: 'txn_DEMO901A',
    receiptNo: 'RCPT-901A',
    authCode: 'AUTH-884210',
    customerEmail: 'alex.rivera@example.com',
    studentName: 'Saiteja Ginne',
    rollNumber: '2303A51526',
    subtotal: 18000,
    promoCode: 'WELCOME20',
    discount: 3600,
    tax: 0,
    amount: 14400,
    currency: 'INR',
    method: 'card',
    summary: 'Card •••• 4242 (Hostel Residency)',
    status: 'succeeded',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    details: { brand: 'VISA', last4: '4242' },
  },
  {
    id: 'txn_DEMO772B',
    receiptNo: 'RCPT-772B',
    authCode: 'AUTH-632194',
    customerEmail: 'saiteja.ginne@smartcampus.edu',
    studentName: 'Saiteja Ginne',
    rollNumber: '2303A51526',
    subtotal: 1000,
    promoCode: 'NOTAX',
    discount: 0,
    tax: 0,
    amount: 1000,
    currency: 'INR',
    method: 'upi',
    summary: 'UPI (saiteja@okaxis)',
    status: 'succeeded',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    details: { vpa: 'saiteja@okaxis', verified: true },
  },
];

export function createSandboxOrder(invoiceId: string, amount: number, currency: string = 'INR'): PaymentOrder {
  const timestamp = Date.now();
  const randomSuffix = crypto.randomBytes(4).toString('hex');
  const orderId = `order_${timestamp}_${randomSuffix}`;

  return {
    orderId,
    invoiceId,
    amount,
    currency,
    status: 'created',
    createdAt: new Date().toISOString(),
  };
}

export function generatePaymentSignature(orderId: string, paymentId: string): string {
  const payload = `${orderId}|${paymentId}`;
  return crypto.createHmac('sha256', env.PAYMENT_SANDBOX_SECRET).update(payload).digest('hex');
}

export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  providedSignature: string
): boolean {
  const expectedSignature = generatePaymentSignature(orderId, paymentId);
  return crypto.timingSafeEqual(
    Buffer.from(expectedSignature, 'utf-8'),
    Buffer.from(providedSignature, 'utf-8')
  );
}

export function recordSuccessfulPayment(
  orderId: string,
  paymentId: string,
  invoiceId: string,
  amount: number,
  signature: string,
  paymentMethod: string = 'card',
  currency: string = 'INR'
): PaymentReceipt {
  if (processedTransactions.has(paymentId)) {
    throw new Error('Duplicate payment transaction detected. Idempotency violation.');
  }

  processedTransactions.add(paymentId);

  const receiptId = `rcpt_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  return {
    receiptId,
    orderId,
    paymentId,
    invoiceId,
    amount,
    currency,
    paymentMethod,
    paidAt: new Date().toISOString(),
    verified: true,
    signature,
  };
}

export function chargePayment(data: {
  customerEmail: string;
  studentName?: string;
  rollNumber?: string;
  subtotal: number;
  promoCode?: string;
  discount?: number;
  tax?: number;
  amount: number;
  currency?: string;
  method: string;
  details?: Record<string, any>;
  simulateDecline?: boolean;
}): { transaction: TransactionRecord; receipt: Record<string, any> } {
  const {
    customerEmail,
    studentName,
    rollNumber,
    subtotal,
    promoCode,
    discount,
    tax,
    amount,
    currency = 'INR',
    method,
    details = {},
    simulateDecline = false,
  } = data;

  if (!amount || Number(amount) <= 0) {
    throw new Error('Invalid payment amount. Amount must be greater than 0.');
  }

  if (simulateDecline) {
    const error: any = new Error('Payment was declined by issuing processor (Simulated Decline 402).');
    error.status = 402;
    error.code = 'PROCESSOR_DECLINED';
    throw error;
  }

  const supported = ['card', 'upi', 'wallet', 'bank', 'bnpl', 'crypto'];
  const normMethod = (method || '').toLowerCase();
  if (!supported.includes(normMethod)) {
    throw new Error(`Unsupported payment method "${method}". Supported: ${supported.join(', ')}`);
  }

  const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
  const tx: TransactionRecord = {
    id: 'txn_' + randomSuffix,
    receiptNo: 'RCPT-' + randomSuffix.slice(0, 4),
    authCode: 'AUTH-' + Math.floor(100000 + Math.random() * 900000),
    customerEmail: customerEmail || 'student@smartcampus.edu',
    studentName: studentName || 'Saiteja Ginne',
    rollNumber: rollNumber || '2303A51526',
    subtotal: Number(subtotal || amount),
    promoCode: promoCode || null,
    discount: Number(discount || 0),
    tax: Number(tax || 0),
    amount: Number(amount),
    currency,
    method: normMethod,
    summary: details?.summary || `${normMethod.toUpperCase()} Payment`,
    status: 'succeeded',
    createdAt: new Date().toISOString(),
    details,
  };

  transactions.unshift(tx);

  return {
    transaction: tx,
    receipt: {
      receiptNo: tx.receiptNo,
      receiptNumber: tx.receiptNo,
      authCode: tx.authCode,
      recipient: tx.customerEmail,
      studentName: tx.studentName,
      rollNumber: tx.rollNumber,
      totalPaid: `${tx.amount.toFixed(2)} ${tx.currency}`,
      method: tx.method,
      summary: tx.summary,
      createdAt: tx.createdAt,
    },
  };
}

export function refundPayment(transactionId: string): TransactionRecord {
  const tx = transactions.find((t) => t.id === transactionId);
  if (!tx) {
    throw new Error('Transaction record not found.');
  }
  if (tx.status === 'refunded') {
    throw new Error('Transaction has already been refunded.');
  }
  tx.status = 'refunded';
  return tx;
}

export function getReceiptById(id: string): TransactionRecord | undefined {
  return transactions.find((t) => t.id === id || t.receiptNo === id);
}

export function getSupportedPaymentMethods() {
  return {
    methods: ['card', 'upi', 'wallet', 'bank', 'bnpl', 'crypto'],
    currencies: ['INR', 'USD', 'EUR'],
    promoCodes: ['WELCOME20', 'SAVE10', 'NOTAX', 'MERIT25', 'CAMPUS50'],
    merchantVault: '0x71C9Ac20A2F3E4889A4F2B9c1E8D93427D60bFA',
  };
}
