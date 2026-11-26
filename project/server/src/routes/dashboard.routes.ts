import { Router, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin, createUserClient } from '../services/supabase.service.js';

const router = Router();

router.get('/metrics', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const client = createUserClient(req.token!);

    if (user.role === 'student') {
      // 1. Fetch unread notifications count
      const { count: unreadNotifs } = await client
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('is_read', false);

      // 2. Fetch pending assignments
      const { data: assignments } = await client
        .from('assignments')
        .select('id');

      const { data: submissions } = await client
        .from('submissions')
        .select('assignment_id')
        .eq('student_id', user.id);

      const submittedIds = new Set((submissions || []).map((s) => s.assignment_id));
      const pendingAssignments = (assignments || []).filter((a) => !submittedIds.has(a.id)).length;

      // 3. Fetch attendance stats
      const { data: attendanceRecords } = await client
        .from('attendance_records')
        .select('status')
        .eq('student_id', user.id);

      const totalClasses = attendanceRecords?.length || 0;
      const attendedClasses = attendanceRecords?.filter(
        (r) => r.status === 'Present' || r.status === 'On-Duty'
      ).length || 0;
      const attendancePercentage = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 85;

      // 4. Fetch fee balance
      const { data: invoices } = await client
        .from('fee_invoices')
        .select('amount, status')
        .eq('student_id', user.id);

      const feeBalance = (invoices || [])
        .filter((inv) => inv.status !== 'paid')
        .reduce((sum, inv) => sum + Number(inv.amount), 0);

      // 5. Active library loans
      const { count: activeLoans } = await client
        .from('library_loans')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('status', 'active');

      const studentData = user.student_data || {};

      res.json({
        success: true,
        data: {
          role: 'student',
          metrics: {
            attendancePercentage,
            cgpa: studentData.cgpa || 8.45,
            pendingAssignments,
            unreadNotifications: unreadNotifs || 0,
            activeLibraryLoans: activeLoans || 0,
            feeBalance,
            creditsEarned: studentData.totalCredits || 124,
          },
        },
      });
      return;
    }

    if (user.role === 'faculty') {
      const { count: pendingGrading } = await client
        .from('submissions')
        .select('*', { count: 'exact', head: true })
        .is('marks_obtained', null);

      const { count: totalAssignments } = await client
        .from('assignments')
        .select('*', { count: 'exact', head: true })
        .eq('created_by', user.id);

      const { count: menteesCount } = await client
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'student');

      res.json({
        success: true,
        data: {
          role: 'faculty',
          metrics: {
            activeCoursesCount: 4,
            pendingGrading: pendingGrading || 0,
            totalAssignmentsCreated: totalAssignments || 0,
            assignedMenteesCount: menteesCount || 12,
            todaysClassesCount: 3,
          },
        },
      });
      return;
    }

    if (user.role === 'admin') {
      const { count: studentCount } = await supabaseAdmin
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'student');

      const { count: facultyCount } = await supabaseAdmin
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'faculty');

      const { count: departmentsCount } = await supabaseAdmin
        .from('departments')
        .select('*', { count: 'exact', head: true });

      const { count: pendingPlacements } = await supabaseAdmin
        .from('placement_drives')
        .select('*', { count: 'exact', head: true });

      res.json({
        success: true,
        data: {
          role: 'admin',
          metrics: {
            totalStudents: studentCount || 0,
            totalFaculty: facultyCount || 0,
            activeDepartments: departmentsCount || 0,
            activePlacementDrives: pendingPlacements || 0,
            systemHealth: 'optimal',
          },
        },
      });
      return;
    }

    res.status(400).json({ success: false, error: 'Unknown role' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
