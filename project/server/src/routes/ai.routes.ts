import { Router, Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AuthenticatedRequest } from '../types/index.js';
import {
  generateAIChatResponse,
  generateAIGrading,
  scoreResumeATS,
  getAIProviderStatus,
  analyzeAcademicDocument,
} from '../services/ai.service.js';
import {
  aiChatSchema,
  aiGradeSchema,
  aiAtsScoreSchema,
  aiDocumentAnalysisSchema,
} from '../schemas/index.js';

const router = Router();

// AI Provider Status & Capabilities
router.get('/status', (_req, res: Response) => {
  res.json({
    success: true,
    data: getAIProviderStatus(),
  });
});

// UniPulse Copilot Chat
router.post('/chat', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = aiChatSchema.parse(req.body);
    const user = req.user!;

    const sessionContext = {
      role: user.role,
      userName: user.full_name,
      department: user.department,
      institutionId: user.institution_id,
      ...parsed.context,
    };

    const result = await generateAIChatResponse(
      parsed.message,
      parsed.history as any,
      sessionContext
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Automated Assignment Grading (Faculty & Admin only)
router.post('/grade', requireAuth, requireRole(['faculty', 'admin']), async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = aiGradeSchema.parse(req.body);

    const result = await generateAIGrading(
      parsed.assignmentTitle,
      parsed.rubric,
      parsed.studentAnswer,
      parsed.maxMarks
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// Resume ATS Scorer
router.post('/ats-score', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = aiAtsScoreSchema.parse(req.body);

    const result = await scoreResumeATS(
      parsed.resumeText,
      parsed.targetRole,
      parsed.jobDescription
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

// AI Document Assistant (Summarize, MCQs, Flashcards, Q&A)
router.post('/document-analysis', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = aiDocumentAnalysisSchema.parse(req.body);

    const result = await analyzeAcademicDocument(
      parsed.documentTitle,
      parsed.documentContent,
      parsed.task,
      parsed.sectionQuery
    );

    res.json({
      success: true,
      data: result,
    });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message });
  }
});

export default router;
