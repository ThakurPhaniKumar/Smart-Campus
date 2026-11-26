import { Router, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin, createUserClient } from '../services/supabase.service.js';
import { createAnnouncementSchema } from '../schemas/index.js';

const router = Router();

// List announcements
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const client = createUserClient(req.token!);

    const { data, error } = await client
      .from('announcements')
      .select(`
        *,
        author:profiles!author_id (
          full_name,
          role
        )
      `)
      .or(`target_role.eq.all,target_role.eq.${user.role}`)
      .order('is_important', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(30);

    if (error) throw error;

    res.json({ success: true, data: data || [] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create announcement (Faculty / Admin only)
router.post(
  '/',
  requireAuth,
  requireRole(['faculty', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const parsed = createAnnouncementSchema.parse(req.body);
      const user = req.user!;

      const { data, error } = await supabaseAdmin
        .from('announcements')
        .insert({
          title: parsed.title,
          content: parsed.content,
          author_id: user.id,
          target_role: parsed.targetRole,
          department: parsed.department || null,
          is_important: parsed.isImportant,
          expires_at: parsed.expiresAt || null,
        })
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Announcement published successfully',
        data,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

export default router;
