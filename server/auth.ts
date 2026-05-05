import type { Express, RequestHandler } from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import bcrypt from "bcryptjs";
import { pool } from "./db";
import { storage } from "./storage";
import type { User } from "@shared/schema";

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      name: string;
      avatarUrl: string | null;
    }
  }
}

function toSessionUser(u: User): Express.User {
  return { id: u.id, email: u.email, name: u.name, avatarUrl: u.avatarUrl };
}

export function getCallbackBaseUrl(): string {
  if (process.env.AUTH_BASE_URL) return process.env.AUTH_BASE_URL.replace(/\/$/, "");
  const domains = process.env.REPLIT_DOMAINS?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  if (domains.length > 0) return `https://${domains[0]}`;
  const port = process.env.PORT || "5000";
  return `http://localhost:${port}`;
}

export function setupAuth(app: Express): void {
  const PgStore = connectPgSimple(session);
  const sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret) {
    throw new Error("SESSION_SECRET is required");
  }

  app.set("trust proxy", 1);
  app.use(
    session({
      store: new PgStore({ pool, tableName: "session", createTableIfMissing: true }),
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
      },
    }),
  );

  passport.use(
    new LocalStrategy({ usernameField: "email", passwordField: "password" }, async (email, password, done) => {
      try {
        const user = await storage.getUserByEmail(email.toLowerCase().trim());
        if (!user || !user.passwordHash) {
          return done(null, false, { message: "Invalid email or password" });
        }
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok) return done(null, false, { message: "Invalid email or password" });
        return done(null, toSessionUser(user));
      } catch (err) {
        return done(err as Error);
      }
    }),
  );

  const googleId = process.env.GOOGLE_CLIENT_ID;
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (googleId && googleSecret) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: googleId,
          clientSecret: googleSecret,
          // callbackURL is intentionally omitted here; it is passed dynamically
          // per-request in routes.ts so it always matches the domain the user
          // is actually on (residelly.com, dev preview, etc.)
          callbackURL: "/api/auth/google/callback",
          scope: ["profile", "email"],
          state: true,
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            const email = profile.emails?.[0]?.value?.toLowerCase().trim();
            if (!email) return done(new Error("Google account did not return an email"));
            const name = profile.displayName || email.split("@")[0];
            const avatarUrl = profile.photos?.[0]?.value ?? null;
            const user = await storage.upsertGoogleUser({
              googleId: profile.id,
              email,
              name,
              avatarUrl,
            });
            return done(null, toSessionUser(user));
          } catch (err) {
            return done(err as Error);
          }
        },
      ),
    );
  }

  passport.serializeUser((user: Express.User, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUserById(id);
      if (!user) return done(null, false);
      done(null, toSessionUser(user));
    } catch (err) {
      done(err as Error);
    }
  });

  app.use(passport.initialize());
  app.use(passport.session());
}

export const requireAuth: RequestHandler = (req, res, next) => {
  if (req.isAuthenticated && req.isAuthenticated() && req.user) return next();
  return res.status(401).json({ message: "Authentication required" });
};

/**
 * Establish an authenticated session by first regenerating the session id
 * (defense against session fixation) and then calling req.login.
 */
export function loginWithRegeneration(
  req: import("express").Request,
  user: Express.User,
  cb: (err?: Error) => void,
): void {
  req.session.regenerate((regenErr) => {
    if (regenErr) return cb(regenErr);
    req.login(user, (loginErr) => {
      if (loginErr) return cb(loginErr);
      req.session.save(cb);
    });
  });
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export function isGoogleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
