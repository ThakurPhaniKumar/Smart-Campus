import { Router, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin, createUserClient } from '../services/supabase.service.js';
import { createAssignmentSchema } from '../schemas/index.js';

const router = Router();

// In-memory fallback todos for demo/offline resilience
const fallbackTodos: any[] = [
  { id: 'todo-1', user_id: 'default', course_key: 'AVR', title: 'Finish Unity AR spatial audio shader script', priority: 'High', due_date: '10-11-2026', is_completed: false, created_at: new Date().toISOString() },
  { id: 'todo-2', user_id: 'default', course_key: 'QC', title: 'Write unit tests for Grover Oracle permutation matrix', priority: 'Medium', due_date: '12-11-2026', is_completed: false, created_at: new Date().toISOString() },
  { id: 'todo-3', user_id: 'default', course_key: 'DCO', title: 'Review Prof. Srinivas remarks on PUE audit report', priority: 'Low', due_date: '08-11-2026', is_completed: true, created_at: new Date().toISOString() },
  { id: 'todo-4', user_id: 'default', course_key: 'RL', title: 'Read Sutton & Barto Chapter 13 on Policy Gradients', priority: 'High', due_date: '11-11-2026', is_completed: false, created_at: new Date().toISOString() },
  { id: 'todo-5', user_id: 'default', course_key: 'QC', title: 'Download Qiskit NISQ noise model calibration notebook', priority: 'Medium', due_date: '09-11-2026', is_completed: true, created_at: new Date().toISOString() },
  { id: 'todo-6', user_id: 'default', course_key: 'RL', title: 'Prepare 5-slide deck for LunarLander A2C checkpoint', priority: 'High', due_date: '15-11-2026', is_completed: false, created_at: new Date().toISOString() },
];

// List assignments (students see submission status; faculty see submission counts)
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const client = createUserClient(req.token!);

    const { data: assignments, error } = await client
      .from('assignments')
      .select('*')
      .order('due_date', { ascending: true });

    if (error) throw error;

    if (user.role === 'student') {
      const { data: submissions } = await client
        .from('submissions')
        .select('*')
        .eq('student_id', user.id);

      const submissionMap = new Map((submissions || []).map((s: any) => [s.assignment_id, s]));

      const enriched = (assignments || []).map((a: any) => {
        const sub = submissionMap.get(a.id);
        return {
          ...a,
          submitted: !!sub,
          submission: sub || null,
          status: sub ? (sub.marks_obtained !== null ? 'Graded' : 'Submitted') : 'Pending',
        };
      });

      res.json({ success: true, data: enriched });
      return;
    }

    // Faculty or admin: include submission counts
    const { data: allSubmissions } = await client
      .from('submissions')
      .select('assignment_id, marks_obtained');

    const countsMap = new Map<string, { total: number; graded: number }>();
    (allSubmissions || []).forEach((s: any) => {
      const curr = countsMap.get(s.assignment_id) || { total: 0, graded: 0 };
      curr.total += 1;
      if (s.marks_obtained !== null) curr.graded += 1;
      countsMap.set(s.assignment_id, curr);
    });

    const enriched = (assignments || []).map((a: any) => ({
      ...a,
      submissionStats: countsMap.get(a.id) || { total: 0, graded: 0 },
    }));

    res.json({ success: true, data: enriched });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create assignment (Faculty/Admin only)
router.post(
  '/',
  requireAuth,
  requireRole(['faculty', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const parsed = createAssignmentSchema.parse(req.body);
      const user = req.user!;

      const insertPayload: any = {
        subject_code: parsed.subjectCode,
        title: parsed.title,
        description: parsed.description || null,
        due_date: parsed.dueDate || null,
        max_marks: parsed.maxMarks,
        attachment_url: parsed.attachmentUrl || null,
        attachment_name: parsed.attachmentName || null,
        assignment_type: parsed.assignmentType || 'Coding Lab',
        accepted_file_types: parsed.acceptedFileTypes || '.pdf,.zip,.py,.ipynb,.doc,.docx',
        max_file_size: parsed.maxFileSize || 25,
        allow_late_submission: parsed.allowLateSubmission !== undefined ? parsed.allowLateSubmission : true,
        rubric: parsed.rubric || null,
        status: parsed.status || 'published',
        created_by: user.id,
      };

      const { data: newAssignment, error } = await supabaseAdmin
        .from('assignments')
        .insert(insertPayload)
        .select()
        .single();

      if (error) throw error;

      // Broadcast announcement notification to students
      await supabaseAdmin.from('notifications').insert({
        title: `New Assignment: ${parsed.title}`,
        message: `A new assignment was posted for ${parsed.subjectCode}. Max marks: ${parsed.maxMarks}. Due: ${parsed.dueDate || 'TBD'}.`,
        type: 'assignment',
        is_read: false,
        link: '/assignments',
      });

      res.status(201).json({
        success: true,
        message: 'Assignment created successfully',
        data: newAssignment,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

// Update Assignment (Faculty/Admin only)
router.patch(
  '/:id',
  requireAuth,
  requireRole(['faculty', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const { data, error } = await supabaseAdmin
        .from('assignments')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.json({ success: true, message: 'Assignment updated successfully', data });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

// Delete or Archive Assignment (Faculty/Admin only)
router.delete(
  '/:id',
  requireAuth,
  requireRole(['faculty', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { error } = await supabaseAdmin
        .from('assignments')
        .delete()
        .eq('id', id);

      if (error) throw error;

      res.json({ success: true, message: 'Assignment deleted successfully' });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

// ==========================================
// ACADEMIC TO-DOS ENDPOINTS
// ==========================================

// Get user to-dos
router.get('/todos', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const client = createUserClient(req.token!);

    const { data, error } = await client
      .from('academic_todos')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      // Fallback
      res.json({ success: true, data: fallbackTodos });
      return;
    }

    res.json({ success: true, data });
  } catch {
    res.json({ success: true, data: fallbackTodos });
  }
});

// Add to-do
router.post('/todos', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const { title, courseKey, priority, dueDate, description } = req.body;

    const newTodo = {
      user_id: user.id,
      course_key: courseKey || 'GEN',
      title,
      description: description || null,
      priority: priority || 'Medium',
      due_date: dueDate || 'TBD',
      is_completed: false,
    };

    const { data, error } = await supabaseAdmin
      .from('academic_todos')
      .insert(newTodo)
      .select()
      .single();

    if (error) {
      const fallbackItem = { ...newTodo, id: `todo-${Date.now()}`, created_at: new Date().toISOString() };
      fallbackTodos.unshift(fallbackItem);
      res.status(201).json({ success: true, data: fallbackItem });
      return;
    }

    res.status(201).json({ success: true, data });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Toggle or update to-do
router.patch('/todos/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { isCompleted, title, priority, dueDate } = req.body;

    const updates: any = { updated_at: new Date().toISOString() };
    if (isCompleted !== undefined) updates.is_completed = isCompleted;
    if (title !== undefined) updates.title = title;
    if (priority !== undefined) updates.priority = priority;
    if (dueDate !== undefined) updates.due_date = dueDate;

    const { data, error } = await supabaseAdmin
      .from('academic_todos')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      const item = fallbackTodos.find((t) => t.id === id);
      if (item) {
        if (isCompleted !== undefined) item.is_completed = isCompleted;
      }
      res.json({ success: true, data: item });
      return;
    }

    res.json({ success: true, data });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Delete to-do
router.delete('/todos/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin
      .from('academic_todos')
      .delete()
      .eq('id', id);

    if (error) {
      const idx = fallbackTodos.findIndex((t) => t.id === id);
      if (idx !== -1) fallbackTodos.splice(idx, 1);
    }

    res.json({ success: true, message: 'To-do item deleted' });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

export default router;
