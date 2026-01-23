import type { Request, Response, NextFunction } from 'express';

export const requestLogger = (req: Request, _res: Response, next: NextFunction) => {
  // Minimal logging for development visibility.
  console.log(`${req.method} ${req.path}`);
  next();
};
