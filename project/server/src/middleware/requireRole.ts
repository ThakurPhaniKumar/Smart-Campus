import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, Role } from '../types/index.js';

export function requireRole(allowedRoles: Role[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Unauthorized: No authenticated user session found',
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: `Forbidden: Access restricted to roles [${allowedRoles.join(', ')}]. Caller has role "${req.user.role}".`,
      });
      return;
    }

    next();
  };
}
