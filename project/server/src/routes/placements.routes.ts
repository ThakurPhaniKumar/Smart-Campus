import { Router, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin, createUserClient } from '../services/supabase.service.js';
import { applyPlacementSchema, createDriveSchema } from '../schemas/index.js';

const router = Router();

// List placement drives with student eligibility check
router.get('/drives', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const client = createUserClient(req.token!);

    const { data: drives, error } = await client
      .from('placement_drives')
      .select('*')
      .order('deadline', { ascending: true });

    if (error) throw error;

    if (user.role === 'student') {
      const studentCgpa = user.student_data?.cgpa || 0;

      // Fetch user's existing applications
      const { data: applications } = await client
        .from('applications')
        .select('*')
        .eq('student_id', user.id);

      const appMap = new Map((applications || []).map((a) => [a.drive_id, a]));

      const enriched = (drives || []).map((d) => {
        const app = appMap.get(d.id);
        const isEligible = !d.min_cgpa || studentCgpa >= d.min_cgpa;

        return {
          ...d,
          isEligible,
          userCgpa: studentCgpa,
          hasApplied: !!app,
          application: app || null,
        };
      });

      res.json({ success: true, data: enriched });
      return;
    }

    res.json({ success: true, data: drives || [] });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Student applies to placement drive
router.post('/apply', requireAuth, requireRole(['student']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = applyPlacementSchema.parse(req.body);
    const user = req.user!;
    const client = createUserClient(req.token!);

    // Verify drive exists and student meets eligibility
    const { data: drive, error: driveErr } = await client
      .from('placement_drives')
      .select('*')
      .eq('id', parsed.driveId)
      .single();

    if (driveErr || !drive) {
      res.status(404).json({ success: false, error: 'Placement drive not found' });
      return;
    }

    const studentCgpa = user.student_data?.cgpa || 0;
    if (drive.min_cgpa && studentCgpa < drive.min_cgpa) {
      res.status(400).json({
        success: false,
        error: `Ineligible: Drive requires minimum CGPA of ${drive.min_cgpa}, your current CGPA is ${studentCgpa}.`,
      });
      return;
    }

    // Insert application
    const { data: application, error: appErr } = await client
      .from('applications')
      .insert({
        drive_id: parsed.driveId,
        student_id: user.id,
        resume_url: parsed.resumePath,
        status: 'applied',
      })
      .select()
      .single();

    if (appErr) {
      if (appErr.code === '23505') {
        res.status(400).json({ success: false, error: 'You have already applied to this drive.' });
        return;
      }
      throw appErr;
    }

    res.status(201).json({
      success: true,
      message: `Application submitted successfully for ${drive.company} - ${drive.role}`,
      data: application,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Admin creates placement drive
router.post(
  '/drives',
  requireAuth,
  requireRole(['admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const parsed = createDriveSchema.parse(req.body);

      const { data, error } = await supabaseAdmin
        .from('placement_drives')
        .insert({
          company: parsed.company,
          role: parsed.role,
          ctc: parsed.ctc,
          location: parsed.location || null,
          min_cgpa: parsed.minCgpa || null,
          deadline: parsed.deadline || null,
          description: parsed.description || null,
        })
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Placement drive created successfully',
        data,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

export default router;
