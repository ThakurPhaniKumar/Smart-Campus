import { Router, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin, createUserClient } from '../services/supabase.service.js';
import { createAttendanceSessionSchema } from '../schemas/index.js';

const router = Router();

// Student: get overall and course-wise attendance summary
router.get('/summary', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const client = createUserClient(req.token!);

    // Query attendance records for current student
    const { data: records, error } = await client
      .from('attendance_records')
      .select(`
        id,
        status,
        remarks,
        session:attendance_sessions (
          id,
          course_code,
          session_date,
          slot,
          topic,
          venue
        )
      `)
      .eq('student_id', user.id);

    if (error) {
      throw error;
    }

    // Group by course_code
    const courseStats: Record<
      string,
      { courseCode: string; total: number; attended: number; logs: any[] }
    > = {};

    (records || []).forEach((rec: any) => {
      const session = rec.session;
      if (!session) return;
      const code = session.course_code;

      if (!courseStats[code]) {
        courseStats[code] = { courseCode: code, total: 0, attended: 0, logs: [] };
      }

      courseStats[code].total += 1;
      if (rec.status === 'Present' || rec.status === 'On-Duty') {
        courseStats[code].attended += 1;
      }

      courseStats[code].logs.push({
        id: rec.id,
        date: session.session_date,
        slot: session.slot,
        status: rec.status,
        topic: session.topic,
        venue: session.venue,
      });
    });

    const courses = Object.values(courseStats).map((cs) => {
      const percentage = cs.total > 0 ? Math.round((cs.attended / cs.total) * 100) : 100;
      return {
        ...cs,
        percentage,
        isShortage: percentage < 75,
      };
    });

    const totalClasses = courses.reduce((acc, c) => acc + c.total, 0);
    const totalAttended = courses.reduce((acc, c) => acc + c.attended, 0);
    const overallPercentage = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 85;

    res.json({
      success: true,
      data: {
        overallPercentage,
        totalClasses,
        totalAttended,
        isBelowThreshold: overallPercentage < 75,
        courses,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Faculty/Admin: Mark Attendance for a class session
router.post(
  '/mark',
  requireAuth,
  requireRole(['faculty', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const parsed = createAttendanceSessionSchema.parse(req.body);
      const user = req.user!;

      // 1. Check for duplicate session on same course, date, and slot
      const { data: existingSession } = await supabaseAdmin
        .from('attendance_sessions')
        .select('id')
        .eq('course_code', parsed.courseCode)
        .eq('session_date', parsed.date)
        .eq('slot', parsed.slot)
        .maybeSingle();

      let sessionId = existingSession?.id;

      if (!sessionId) {
        // Create new session
        const { data: newSession, error: sessionErr } = await supabaseAdmin
          .from('attendance_sessions')
          .insert({
            course_code: parsed.courseCode,
            faculty_id: user.id,
            section_id: parsed.sectionId || null,
            session_date: parsed.date,
            slot: parsed.slot,
            topic: parsed.topic || 'General Lecture',
            venue: parsed.venue || 'Classroom',
          })
          .select()
          .single();

        if (sessionErr) throw sessionErr;
        sessionId = newSession.id;
      }

      // 2. Upsert attendance records
      const recordsToInsert = parsed.records.map((r) => ({
        session_id: sessionId,
        student_id: r.studentId,
        status: r.status,
        remarks: r.remarks || null,
      }));

      const { error: recordsErr } = await supabaseAdmin
        .from('attendance_records')
        .upsert(recordsToInsert, { onConflict: 'session_id,student_id' });

      if (recordsErr) throw recordsErr;

      // 3. Check for student threshold warnings and trigger notifications
      const absentStudents = parsed.records.filter((r) => r.status === 'Absent');
      for (const abs of absentStudents) {
        // Create student notification for absence
        await supabaseAdmin.from('notifications').insert({
          user_id: abs.studentId,
          title: `Absence Recorded: ${parsed.courseCode}`,
          message: `You were marked Absent for ${parsed.courseCode} on ${parsed.date} (${parsed.slot}). If this is an error, contact your faculty.`,
          type: 'attendance_alert',
          is_read: false,
          link: '/attendance',
        });
      }

      res.status(201).json({
        success: true,
        message: `Attendance marked successfully for ${parsed.records.length} students.`,
        data: {
          sessionId,
          courseCode: parsed.courseCode,
          date: parsed.date,
          slot: parsed.slot,
          totalSubmitted: parsed.records.length,
        },
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

export default router;
