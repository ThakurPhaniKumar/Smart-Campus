import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types/index.js';
import { verifyUserToken } from '../services/supabase.service.js';

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Unauthorized: Missing or malformed Authorization header',
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const user = await verifyUserToken(token);

    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: Invalid, expired, or revoked access token',
      });
      return;
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal authentication error',
    });
  }
}
