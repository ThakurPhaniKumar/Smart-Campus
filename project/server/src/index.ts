import { app } from './app.js';
import { env } from './config/env.js';

const server = app.listen(env.PORT, () => {
  console.log(`[UniPulse ERP Server] Running on http://localhost:${env.PORT} in ${env.NODE_ENV} mode`);
  console.log(`[UniPulse ERP Server] Health Check: http://localhost:${env.PORT}/api/health`);
  console.log(`[UniPulse ERP Server] API Root: http://localhost:${env.PORT}/api/v1`);
});

process.on('SIGTERM', () => {
  console.log('[UniPulse ERP Server] SIGTERM received. Gracefully shutting down...');
  server.close(() => {
    console.log('[UniPulse ERP Server] Process terminated.');
  });
});
