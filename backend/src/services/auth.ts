import passport from 'passport';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import { loadEnv } from '../config/env.js';
import { upsertUser, findUserById } from './users.js';

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string | null;
}

const mapProfile = (profile: Profile): SessionUser => {
  const email = profile.emails?.[0]?.value ?? '';
  return {
    id: profile.id,
    email,
    displayName: profile.displayName,
    avatarUrl: profile.photos?.[0]?.value ?? null,
  };
};

export const configurePassport = () => {
  const env = loadEnv();

  passport.use(
    new GoogleStrategy(
      {
        clientID: env.googleClientId,
        clientSecret: env.googleClientSecret,
        callbackURL: env.googleRedirectUrl,
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const user = mapProfile(profile);
          const id = user.id;
          await upsertUser({ ...user, id });
          done(null, { ...user, id });
        } catch (error) {
          done(error as Error);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, (user as SessionUser).id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await findUserById(id);
      done(null, user ?? null);
    } catch (error) {
      done(error as Error);
    }
  });
};
