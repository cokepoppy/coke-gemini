import { Router } from 'express';
import passport from 'passport';
import { loadEnv } from '../config/env.js';
import { requireAuth, AuthedRequest } from '../middleware/require-auth.js';
import { createSession, revokeSession } from '../services/user-session.js';

export const authRouter = Router();
const env = loadEnv();

authRouter.get('/google/start', passport.authenticate('google', {
  scope: ['profile', 'email'],
  prompt: 'select_account',
}));

authRouter.get('/google/callback', passport.authenticate('google', {
  failureRedirect: `${env.frontendOrigin}/?auth=failed`,
}), async (req, res, next) => {
  try {
    const sessionId = req.sessionID;
    const user = req.user as { id: string };
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await createSession(sessionId, user.id, expiresAt);
    res.redirect(env.frontendOrigin);
  } catch (error) {
    next(error);
  }
});

authRouter.post('/logout', async (req, res, next) => {
  const sessionId = req.sessionID;
  const requestWithLogout = req as AuthedRequest & { logout?: (cb: (err?: Error) => void) => void };
  if (typeof requestWithLogout.logout !== 'function') {
    res.status(204).send();
    return;
  }
  requestWithLogout.logout(async (err) => {
    if (err) return next(err);
    if (sessionId) {
      await revokeSession(sessionId);
    }
    req.session?.destroy(() => {
      res.status(204).send();
    });
  });
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});
