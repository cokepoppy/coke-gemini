import express from 'express';
import cors from 'cors';
import session from 'express-session';
import passport from 'passport';
import { loadEnv } from './config/env.js';
import { configureProxy } from './config/proxy.js';
import { requestLogger } from './middleware/request-logger.js';
import { errorHandler } from './middleware/error-handler.js';
import { authRouter } from './api/auth.js';
import { conversationsRouter } from './api/conversations.js';
import { presentationsRouter } from './api/presentations.js';
import { pointsRouter } from './api/points.js';
import { configurePassport } from './services/auth.js';
import { ensureSchema } from './models/schema.js';
import { requireAuth, AuthedRequest } from './middleware/require-auth.js';

configureProxy();
const env = loadEnv();

const app = express();
const sessionMaxAgeMs = 7 * 24 * 60 * 60 * 1000;

configurePassport();

app.use(cors({
  origin: env.frontendOrigin,
  credentials: true,
}));
app.use('/points/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '2mb' }));
app.use(requestLogger);
app.use(session({
  secret: env.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: 'lax',
    maxAge: sessionMaxAgeMs,
  },
}));
app.use(passport.initialize());
app.use(passport.session());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', authRouter);
app.get('/me', requireAuth, (req: AuthedRequest, res) => {
  res.json(req.user);
});
app.use('/conversations', conversationsRouter);
app.use('/presentations', presentationsRouter);
app.use('/points', pointsRouter);

app.use(errorHandler);

const start = async () => {
  await ensureSchema();
  app.listen(env.port, () => {
    console.log(`API server running on port ${env.port}`);
  });
};

start().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
