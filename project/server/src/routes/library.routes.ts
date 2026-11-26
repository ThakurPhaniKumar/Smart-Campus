import { Router, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin, createUserClient } from '../services/supabase.service.js';
import { reserveBookSchema } from '../schemas/index.js';

const router = Router();

// Search and list catalog books
router.get('/catalog', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const client = createUserClient(req.token!);
    const query = (req.query.q as string) || '';

    let dbQuery = client.from('library_books').select('*');

    if (query) {
      dbQuery = dbQuery.or(`title.ilike.%${query}%,author.ilike.%${query}%,isbn.ilike.%${query}%`);
    }

    const { data, error } = await dbQuery.order('title').limit(50);
    if (error) throw error;

    res.json({ success: true, data: data || [] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get user's loans
router.get('/loans', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const client = createUserClient(req.token!);

    const { data, error } = await client
      .from('library_loans')
      .select(`
        id,
        borrowed_at,
        due_date,
        returned_at,
        status,
        renewal_count,
        book:library_books (
          id,
          isbn,
          title,
          author,
          category
        )
      `)
      .eq('user_id', user.id)
      .order('due_date', { ascending: true });

    if (error) throw error;

    res.json({ success: true, data: data || [] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Renew a loan
router.post('/loans/:id/renew', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;

    // Find loan
    const { data: loan, error: loanErr } = await supabaseAdmin
      .from('library_loans')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    if (loanErr || !loan) {
      res.status(404).json({ success: false, error: 'Active loan record not found' });
      return;
    }

    if (loan.renewal_count >= 3) {
      res.status(400).json({ success: false, error: 'Maximum renewal limit (3) reached for this loan.' });
      return;
    }

    // Extend due date by 14 days
    const currentDue = new Date(loan.due_date);
    currentDue.setDate(currentDue.getDate() + 14);

    const { data: updated, error: updateErr } = await supabaseAdmin
      .from('library_loans')
      .update({
        due_date: currentDue.toISOString(),
        renewal_count: loan.renewal_count + 1,
      })
      .eq('id', id)
      .select()
      .single();

    if (updateErr) throw updateErr;

    res.json({
      success: true,
      message: 'Loan renewed successfully for 14 days.',
      data: updated,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Reserve a book
router.post('/reserve', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = reserveBookSchema.parse(req.body);
    const user = req.user!;

    const { data: book, error: bookErr } = await supabaseAdmin
      .from('library_books')
      .select('id, available_copies, title')
      .eq('id', parsed.bookId)
      .single();

    if (bookErr || !book) {
      res.status(404).json({ success: false, error: 'Book not found' });
      return;
    }

    const { data: reservation, error: resErr } = await supabaseAdmin
      .from('library_reservations')
      .insert({
        book_id: parsed.bookId,
        user_id: user.id,
        status: 'pending',
      })
      .select()
      .single();

    if (resErr) throw resErr;

    res.status(201).json({
      success: true,
      message: `Reservation confirmed for "${book.title}". You will be notified when ready for pickup.`,
      data: reservation,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

export default router;
