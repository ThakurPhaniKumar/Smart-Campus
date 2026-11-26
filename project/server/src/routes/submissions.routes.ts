import { Router, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AuthenticatedRequest } from '../types/index.js';
import { supabaseAdmin, createUserClient } from '../services/supabase.service.js';
import { submitAssignmentSchema, gradeSubmissionSchema } from '../schemas/index.js';

const router = Router();

// Student submits assignment
router.post('/', requireAuth, requireRole(['student']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = submitAssignmentSchema.parse(req.body);
    const user = req.user!;
    const client = createUserClient(req.token!);

    // Check if assignment exists
    const { data: assignment, error: assignErr } = await client
      .from('assignments')
      .select('id, title, max_marks, due_date, allow_late_submission')
      .eq('id', parsed.assignmentId)
      .single();

    if (assignErr || !assignment) {
      res.status(404).json({ success: false, error: 'Assignment not found' });
      return;
    }

    const isLate = assignment.due_date ? new Date() > new Date(assignment.due_date) : false;
    if (isLate && assignment.allow_late_submission === false) {
      res.status(403).json({ success: false, error: 'Late submissions are not permitted for this assignment' });
      return;
    }

    const submissionPayload: any = {
      assignment_id: parsed.assignmentId,
      student_id: user.id,
      file_url: parsed.filePath,
      storage_path: parsed.filePath,
      original_file_name: parsed.originalFileName || parsed.filePath.split('/').pop(),
      file_type: parsed.fileType || 'application/octet-stream',
      file_size: parsed.fileSize || null,
      student_comments: parsed.studentComments || null,
      repository_url: parsed.repositoryUrl || null,
      submitted_at: new Date().toISOString(),
      submission_status: isLate ? 'Late' : 'Submitted',
      is_late: isLate,
    };

    // Upsert submission
    const { data: submission, error: subErr } = await client
      .from('submissions')
      .upsert(submissionPayload, { onConflict: 'assignment_id,student_id' })
      .select()
      .single();

    if (subErr) throw subErr;

    // Notify faculty who created assignment
    if (assignment) {
      await supabaseAdmin.from('notifications').insert({
        title: `Submission Received: ${assignment.title}`,
        message: `Student submitted coursework for ${assignment.title}. Status: ${isLate ? 'Late' : 'On-time'}.`,
        type: 'submission',
        is_read: false,
        link: '/assignments',
      });
    }

    res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully',
      data: submission,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Faculty/Admin: Get all submissions for an assignment
router.get(
  '/assignment/:assignmentId',
  requireAuth,
  requireRole(['faculty', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { assignmentId } = req.params;
      const client = createUserClient(req.token!);

      const { data: submissions, error } = await client
        .from('submissions')
        .select(`
          id,
          assignment_id,
          student_id,
          file_url,
          storage_path,
          original_file_name,
          file_type,
          file_size,
          student_comments,
          repository_url,
          submitted_at,
          marks_obtained,
          letter_grade,
          feedback,
          rubric_scores,
          submission_status,
          is_late,
          graded_at,
          ai_graded,
          ai_confidence,
          student:profiles!student_id (
            id,
            full_name,
            institution_id,
            email
          )
        `)
        .eq('assignment_id', assignmentId)
        .order('submitted_at', { ascending: false });

      if (error) throw error;

      res.json({ success: true, data: submissions });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  }
);

// Get signed download URL for private submission file
router.get('/:id/signed-url', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;

    // Find submission
    const { data: submission, error: subErr } = await supabaseAdmin
      .from('submissions')
      .select('id, student_id, file_url, storage_path')
      .eq('id', id)
      .single();

    if (subErr || !submission) {
      res.status(404).json({ success: false, error: 'Submission not found' });
      return;
    }

    // Authorization: caller must be the student who submitted, or a faculty/admin
    if (user.role === 'student' && submission.student_id !== user.id) {
      res.status(403).json({ success: false, error: 'Access denied to this submission file' });
      return;
    }

    const filePath = submission.storage_path || submission.file_url;
    if (!filePath) {
      res.status(400).json({ success: false, error: 'No file attached to this submission' });
      return;
    }

    // Clean bucket prefix if included
    const cleanPath = filePath.replace(/^submissions\//, '');

    // Generate signed URL valid for 1 hour (3600 seconds)
    const { data: signedData, error: signErr } = await supabaseAdmin.storage
      .from('submissions')
      .createSignedUrl(cleanPath, 3600);

    if (signErr) {
      res.status(500).json({ success: false, error: signErr.message });
      return;
    }

    res.json({
      success: true,
      data: {
        signedUrl: signedData.signedUrl,
        expiresIn: 3600,
      },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Faculty/Admin: Grade a submission
router.post(
  '/:id/grade',
  requireAuth,
  requireRole(['faculty', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const parsed = gradeSubmissionSchema.parse(req.body);
      const user = req.user!;

      // Find submission and assignment max marks
      const { data: existingSub } = await supabaseAdmin
        .from('submissions')
        .select('id, assignment_id, assignment:assignments(max_marks, title)')
        .eq('id', id)
        .single();

      const maxMarks = (existingSub as any)?.assignment?.max_marks || 100;
      if (parsed.marksObtained < 0 || parsed.marksObtained > maxMarks) {
        res.status(400).json({
          success: false,
          error: `Marks obtained (${parsed.marksObtained}) cannot exceed maximum marks (${maxMarks}) or be less than 0`,
        });
        return;
      }

      const updatePayload: any = {
        marks_obtained: parsed.marksObtained,
        letter_grade: parsed.letterGrade || (parsed.marksObtained / maxMarks >= 0.9 ? 'A+' : parsed.marksObtained / maxMarks >= 0.8 ? 'A' : parsed.marksObtained / maxMarks >= 0.7 ? 'B' : 'C'),
        feedback: parsed.feedback || null,
        rubric_scores: parsed.rubricScores || null,
        submission_status: 'Graded',
        graded_at: new Date().toISOString(),
        graded_by: user.id,
        ai_graded: parsed.aiGraded || false,
        ai_confidence: parsed.aiConfidence || null,
      };

      const { data: updated, error } = await supabaseAdmin
        .from('submissions')
        .update(updatePayload)
        .eq('id', id)
        .select(`
          *,
          assignment:assignments(title)
        `)
        .single();

      if (error) throw error;

      // Notify student of grading result
      if (updated && updated.student_id) {
        await supabaseAdmin.from('notifications').insert({
          user_id: updated.student_id,
          title: `Grade Published: ${updated.assignment?.title || 'Assignment'}`,
          message: `Your coursework received ${parsed.marksObtained}/${maxMarks} (${updatePayload.letter_grade}). Feedback: ${parsed.feedback || 'Good work!'}`,
          type: 'grade',
          is_read: false,
          link: '/assignments',
        });
      }

      res.json({
        success: true,
        message: 'Submission graded successfully',
        data: updated,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  }
);

export default router;
