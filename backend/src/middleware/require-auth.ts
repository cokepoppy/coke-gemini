import type { Request, Response, NextFunction } from 'express';
import type { SessionUser } from '../services/auth.js';

export interface AuthedRequest extends Request {
  user?: SessionUser;
}

export const requireAuth = (req: AuthedRequest, res: Response, next: NextFunction) => {
  const authCheck = req as AuthedRequest & { isAuthenticated?: () => boolean };
  const isAuthenticated = typeof authCheck.isAuthenticated === 'function' && authCheck.isAuthenticated();

  if (!isAuthenticated || !req.user) {
    res.status(401).json({ message: 'Not authenticated.' });
    return;
  }
  next();
};
