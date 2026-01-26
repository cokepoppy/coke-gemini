import type { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error(err);
  const status = (err as Error & { status?: number }).status;
  if (status) {
    res.status(status).json({ message: err.message });
    return;
  }
  res.status(500).json({ message: 'Unexpected server error.' });
};
