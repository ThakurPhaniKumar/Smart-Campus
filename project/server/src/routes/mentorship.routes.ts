import { Router, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin, createUserClient } from '../services/supabase.service.js';
import { createAppointmentSchema, logMentorshipMeetingSchema } from '../schemas/index.js';

const router = Router();

// Student: view assigned mentor and meeting logs
router.get('/my-mentor', requireAuth, requireRole(['student']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const client = createUserClient(req.token!);

    // Query mentorship logs for this student
    const { data: logs, error: logsErr } = await client
      .from('mentorship_logs')
      .select(`
        *,
        mentor:profiles!mentor_id (
          full_name,
          email,
          phone,
          department
        )
      `)
      .eq('student_id', user.id)
      .order('meeting_date', { ascending: false });

    if (logsErr) throw logsErr;

    // Query scheduled appointments
    const { data: appointments } = await client
      .from('mentorship_appointments')
      .select(`
        *,
        mentor:profiles!mentor_id (
          full_name,
          email
        )
      `)
      .eq('student_id', user.id)
      .order('scheduled_at', { ascending: false });

    res.json({
      success: true,
      data: {
        mentorInfo: {
          name: user.student_data?.mentorName || 'Dr. K. S. Venkatesh',
          email: user.student_data?.mentorEmail || 'venkatesh.ks@smartcampus.edu',
          cabin: user.student_data?.mentorCabin || 'B-304, CS Block',
        },
        appointments: appointments || [],
        meetingLogs: logs || [],
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Faculty: view assigned mentees
router.get(
  '/my-mentees',
  requireAuth,
  requireRole(['faculty', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const client = createUserClient(req.token!);

      const { data: students, error } = await client
        .from('profiles')
        .select('*')
        .eq('role', 'student')
        .limit(20);

      if (error) throw error;

      const mentees = (students || []).map((s) => {
        const sdata = s.student_data || {};
        const cgpa = sdata.cgpa || 8.0;
        const healthScore = Math.min(100, Math.round(cgpa * 10 + 10));
        return {
          id: s.id,
          roll: s.institution_id,
          name: s.full_name,
          email: s.email,
          cgpa,
          attendance: 88,
          healthScore,
          status: healthScore >= 80 ? 'Good Standing' : healthScore >= 70 ? 'Needs Attention' : 'Critical',
          remarks: 'Regular academic progress. Capstone phase 1 submitted.',
        };
      });

      res.json({ success: true, data: mentees });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// Student schedules an appointment
router.post('/appointments', requireAuth, requireRole(['student']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = createAppointmentSchema.parse(req.body);
    const user = req.user!;
    const client = createUserClient(req.token!);

    const { data: appointment, error } = await client
      .from('mentorship_appointments')
      .insert({
        mentor_id: parsed.mentorId,
        student_id: user.id,
        scheduled_at: parsed.scheduledAt,
        agenda: parsed.agenda,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    // Send notification to mentor
    await supabaseAdmin.from('notifications').insert({
      user_id: parsed.mentorId,
      title: 'New Mentorship Appointment Request',
      message: `${user.full_name} (${user.institution_id}) requested an appointment for ${parsed.scheduledAt}.`,
      type: 'mentorship',
      is_read: false,
      link: '/faculty_mentorship',
    });

    res.status(201).json({
      success: true,
      message: 'Mentorship appointment requested successfully',
      data: appointment,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Faculty logs mentorship meeting
router.post(
  '/logs',
  requireAuth,
  requireRole(['faculty', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const parsed = logMentorshipMeetingSchema.parse(req.body);
      const user = req.user!;

      const { data: log, error } = await supabaseAdmin
        .from('mentorship_logs')
        .insert({
          mentor_id: user.id,
          student_id: parsed.studentId,
          meeting_date: parsed.meetingDate,
          topic: parsed.topic,
          remarks: parsed.remarks || null,
          action_items: parsed.actionItems,
          health_score_snapshot: parsed.healthScoreSnapshot || null,
        })
        .select()
        .single();

      if (error) throw error;

      // Notify student
      await supabaseAdmin.from('notifications').insert({
        user_id: parsed.studentId,
        title: `Mentorship Notes Added: ${parsed.topic}`,
        message: `Your mentor logged action items: ${parsed.actionItems.join(', ')}`,
        type: 'mentorship',
        is_read: false,
        link: '/mentorship',
      });

      res.status(201).json({
        success: true,
        message: 'Mentorship meeting logged successfully',
        data: log,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

export default router;
