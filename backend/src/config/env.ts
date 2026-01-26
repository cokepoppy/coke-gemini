import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  port: number;
  sessionSecret: string;
  frontendOrigin: string;
  googleClientId: string;
  googleClientSecret: string;
  googleRedirectUrl: string;
  databaseUrl: string;
  geminiApiKey: string;
  stripeSecretKey: string;
  stripeWebhookSecret: string;
  stripeSuccessUrl: string;
  stripeCancelUrl: string;
  isProduction: boolean;
}

const requireEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
};

export const loadEnv = (): EnvConfig => ({
  port: Number(process.env.PORT ?? 3001),
  sessionSecret: requireEnv('SESSION_SECRET'),
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000',
  googleClientId: requireEnv('GOOGLE_CLIENT_ID'),
  googleClientSecret: requireEnv('GOOGLE_CLIENT_SECRET'),
  googleRedirectUrl: requireEnv('GOOGLE_REDIRECT_URL'),
  databaseUrl: requireEnv('DATABASE_URL'),
  geminiApiKey: requireEnv('GEMINI_API_KEY'),
  stripeSecretKey: requireEnv('STRIPE_SECRET_KEY'),
  stripeWebhookSecret: requireEnv('STRIPE_WEBHOOK_SECRET'),
  stripeSuccessUrl:
    process.env.STRIPE_SUCCESS_URL ??
    `${process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000'}/?purchase=success`,
  stripeCancelUrl:
    process.env.STRIPE_CANCEL_URL ??
    `${process.env.FRONTEND_ORIGIN ?? 'http://localhost:3000'}/?purchase=cancel`,
  isProduction: process.env.NODE_ENV === 'production',
});
