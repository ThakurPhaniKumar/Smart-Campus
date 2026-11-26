import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { corsOrigins } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';

import healthRoutes from './routes/health.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import assignmentsRoutes from './routes/assignments.routes.js';
import submissionsRoutes from './routes/submissions.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import announcementsRoutes from './routes/announcements.routes.js';
import libraryRoutes from './routes/library.routes.js';
import feesRoutes from './routes/fees.routes.js';
import timetableRoutes from './routes/timetable.routes.js';
import placementsRoutes from './routes/placements.routes.js';
import mentorshipRoutes from './routes/mentorship.routes.js';
import aiRoutes from './routes/ai.routes.js';
import adminRoutes from './routes/admin.routes.js';
import lectureNotesRoutes from './routes/lectureNotes.routes.js';

export const app = express();

// Security and utility middleware
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl) or if origin is in allowlist
      if (!origin || corsOrigins.includes('*') || corsOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health checks
app.use('/api/health', healthRoutes);
app.use('/api/v1/health', healthRoutes);

// Version 1 API modules
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/assignments', assignmentsRoutes);
app.use('/api/v1/submissions', submissionsRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/announcements', announcementsRoutes);
app.use('/api/v1/library', libraryRoutes);
app.use('/api/v1/fees', feesRoutes);
app.use('/api/v1/timetable', timetableRoutes);
app.use('/api/v1/placements', placementsRoutes);
app.use('/api/v1/mentorship', mentorshipRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/lecture-notes', lectureNotesRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Endpoint not found: ${req.method} ${req.url}`,
  });
});

// Central error handler
app.use(errorHandler);
