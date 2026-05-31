import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import { storage } from "./storage";
import {
  insertInquirySchema,
  insertPropertySchema,
  updatePropertySchema,
  registerSchema,
  loginSchema,
  insertWaitlistSignupSchema,
} from "@shared/schema";
import { ZodError } from "zod";
import { setupAuth, requireAuth, hashPassword, isGoogleConfigured, loginWithRegeneration } from "./auth";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";

export async function registerRoutes(_httpServer: Server, app: Express): Promise<Server> {
  setupAuth(app);
  registerObjectStorageRoutes(app, requireAuth);


  app.get("/api/config", (_req, res) => {
    res.json({
      googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || "",
      googleAuthEnabled: isGoogleConfigured(),
    });
  });

  // ----- Auth routes -----
  app.post("/api/auth/register", async (req, res, next) => {
    try {
      const data = registerSchema.parse(req.body);
      const email = data.email.toLowerCase().trim();
      const existing = await storage.getUserByEmail(email);
      if (existing) return res.status(409).json({ message: "An account with that email already exists" });
      const passwordHash = await hashPassword(data.password);
      const user = await storage.createUserWithPassword({ email, name: data.name.trim(), passwordHash });
      loginWithRegeneration(
        req,
        { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl },
        (err) => {
          if (err) return next(err);
          res.status(201).json(req.user);
        },
      );
    } catch (error) {
      if (error instanceof ZodError) return res.status(400).json({ message: "Validation error", errors: error.errors });
      console.error("Register error:", error);
      res.status(500).json({ message: "Failed to register" });
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    try {
      loginSchema.parse(req.body);
    } catch (error) {
      if (error instanceof ZodError) return res.status(400).json({ message: "Validation error", errors: error.errors });
    }
    passport.authenticate("local", (err: Error | null, user: Express.User | false, info: { message?: string } | undefined) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "Invalid email or password" });
      loginWithRegeneration(req, user, (loginErr) => {
        if (loginErr) return next(loginErr);
        res.json(req.user);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res.json({ ok: true });
      });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.isAuthenticated() || !req.user) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });

  if (isGoogleConfigured()) {
    // Build the callback URL for Google OAuth.
    // Prefer AUTH_BASE_URL when set (useful when host headers aren't trustworthy,
    // e.g. behind certain proxies). Otherwise derive from the live request so
    // OAuth naturally follows whichever domain the user arrived on.
    const googleCallbackUrl = (req: import("express").Request) => {
      const base = process.env.AUTH_BASE_URL?.replace(/\/$/, "") ||
        `${req.protocol}://${req.hostname}`;
      return `${base}/api/auth/google/callback`;
    };

    app.get("/api/auth/google", (req, res, next) => {
      passport.authenticate("google", {
        scope: ["profile", "email"],
        callbackURL: googleCallbackUrl(req),
      })(req, res, next);
    });

    app.get("/api/auth/google/callback", (req, res, next) => {
      passport.authenticate(
        "google",
        { callbackURL: googleCallbackUrl(req) },
        (err: Error | null, user: Express.User | false) => {
          if (err || !user) return res.redirect("/login?error=google");
          loginWithRegeneration(req, user, (loginErr) => {
            if (loginErr) return next(loginErr);
            res.redirect("/my-properties");
          });
        },
      )(req, res, next);
    });
  }

  // ----- Properties -----
  app.get("/api/properties", async (req, res) => {
    try {
      const country = req.query.country as string | undefined;
      const search = req.query.search as string | undefined;
      const results = await storage.getProperties(country, search);
      res.json(results);
    } catch {
      res.status(500).json({ message: "Failed to fetch properties" });
    }
  });

  app.get("/api/properties/latest", async (_req, res) => {
    try {
      const results = await storage.getLatestProperties(6);
      res.json(results);
    } catch {
      res.status(500).json({ message: "Failed to fetch latest properties" });
    }
  });

  app.get("/api/my/properties", requireAuth, async (req, res) => {
    try {
      const results = await storage.getPropertiesByOwner(req.user!.id);
      res.json(results);
    } catch (error) {
      console.error("My properties error:", error);
      res.status(500).json({ message: "Failed to fetch your properties" });
    }
  });

  app.get("/api/my/inquiries", requireAuth, async (req, res) => {
    try {
      const results = await storage.getInquiriesForOwner(req.user!.id);
      res.json(results);
    } catch (error) {
      console.error("My inquiries error:", error);
      res.status(500).json({ message: "Failed to fetch inquiries" });
    }
  });

  app.get("/api/properties/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid property ID" });
      const property = await storage.getProperty(id);
      if (!property) return res.status(404).json({ message: "Property not found" });
      res.json(property);
    } catch {
      res.status(500).json({ message: "Failed to fetch property" });
    }
  });

  app.get("/api/properties/:id/similar", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid property ID" });
      const property = await storage.getProperty(id);
      if (!property) return res.status(404).json({ message: "Property not found" });
      const similar = await storage.getSimilarProperties(id, property.country, 3);
      res.json(similar);
    } catch {
      res.status(500).json({ message: "Failed to fetch similar properties" });
    }
  });

  app.post("/api/properties", requireAuth, async (req, res) => {
    try {
      const data = insertPropertySchema.parse(req.body);
      const property = await storage.createProperty(data, req.user!.id);
      res.status(201).json(property);
    } catch (error) {
      if (error instanceof ZodError) return res.status(400).json({ message: "Validation error", errors: error.errors });
      console.error("Failed to create property:", error);
      res.status(500).json({ message: "Failed to create property" });
    }
  });

  app.patch("/api/properties/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid property ID" });
      const patch = updatePropertySchema.parse(req.body);
      const updated = await storage.updateProperty(id, req.user!.id, patch);
      if (!updated) return res.status(404).json({ message: "Property not found or you don't own it" });
      res.json(updated);
    } catch (error) {
      if (error instanceof ZodError) return res.status(400).json({ message: "Validation error", errors: error.errors });
      console.error("Failed to update property:", error);
      res.status(500).json({ message: "Failed to update property" });
    }
  });

  app.delete("/api/properties/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Invalid property ID" });
      const ok = await storage.deleteProperty(id, req.user!.id);
      if (!ok) return res.status(404).json({ message: "Property not found or you don't own it" });
      res.json({ ok: true });
    } catch (error) {
      console.error("Failed to delete property:", error);
      res.status(500).json({ message: "Failed to delete property" });
    }
  });

  // ----- Feature votes -----
  app.get("/api/feature-votes", async (_req, res) => {
    try {
      const counts = await storage.getAllFeatureVotes();
      res.json(counts);
    } catch (error) {
      console.error("Failed to load feature votes:", error);
      res.status(500).json({ message: "Failed to load votes" });
    }
  });

  app.post("/api/feature-votes/:key", async (req, res) => {
    try {
      const key = String(req.params.key || "").trim();
      if (!key || key.length > 120 || !/^[a-z0-9-]+$/.test(key)) {
        return res.status(400).json({ message: "Invalid feature key" });
      }
      const action = req.body?.action;
      if (action !== "up" && action !== "down") {
        return res.status(400).json({ message: "action must be 'up' or 'down'" });
      }
      const count = await storage.changeFeatureVote(key, action === "up" ? 1 : -1);
      res.json({ key, count });
    } catch (error) {
      console.error("Failed to change feature vote:", error);
      res.status(500).json({ message: "Failed to record vote" });
    }
  });

  // ----- Waitlist -----
  app.post("/api/waitlist", async (req, res) => {
    try {
      const data = insertWaitlistSignupSchema.parse(req.body);
      const { alreadyExisted } = await storage.createWaitlistSignup(data);
      const count = await storage.getWaitlistCount();
      res.status(alreadyExisted ? 200 : 201).json({ ok: true, alreadyExisted, count });
    } catch (error) {
      if (error instanceof ZodError) return res.status(400).json({ message: "Validation error", errors: error.errors });
      console.error("Failed to join waitlist:", error);
      res.status(500).json({ message: "Failed to join waitlist" });
    }
  });

  app.get("/api/waitlist/count", async (_req, res) => {
    try {
      const count = await storage.getWaitlistCount();
      res.json({ count });
    } catch (error) {
      console.error("Failed to load waitlist count:", error);
      res.status(500).json({ message: "Failed to load waitlist count" });
    }
  });

  app.post("/api/inquiries", async (req, res) => {
    try {
      const data = insertInquirySchema.parse(req.body);
      const inquiry = await storage.createInquiry(data);
      res.status(201).json(inquiry);
    } catch (error) {
      if (error instanceof ZodError) return res.status(400).json({ message: "Validation error", errors: error.errors });
      res.status(500).json({ message: "Failed to submit inquiry" });
    }
  });

  return _httpServer;
}
