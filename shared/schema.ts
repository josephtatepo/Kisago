import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash"),
  googleId: text("google_id").unique(),
  avatarUrl: text("avatar_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type User = typeof users.$inferSelect;
export type PublicUser = Pick<User, "id" | "email" | "name" | "avatarUrl">;

export const registerSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  name: z.string().min(1, "Name is required").max(120),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  ownerId: varchar("owner_id").references(() => users.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  country: text("country").notNull(),
  type: text("type").notNull(),
  sizeSqm: integer("size_sqm").notNull(),
  priceEur: integer("price_eur").notNull(),
  availableDate: text("available_date").notNull(),
  photos: text("photos").array().notNull().default(sql`'{}'::text[]`),
  features: text("features").array().notNull().default(sql`'{}'::text[]`),
  lat: real("lat"),
  lng: real("lng"),
  publisherName: text("publisher_name").notNull().default("Property Solutions"),
});

export const insertPropertySchema = createInsertSchema(properties, {
  availableDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "availableDate must be in YYYY-MM-DD format")
    .refine((v) => !Number.isNaN(Date.parse(v)), "availableDate is not a valid date"),
  sizeSqm: z.number().int().positive(),
  priceEur: z.number().int().positive(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
}).omit({ id: true, ownerId: true });
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof properties.$inferSelect;

export const updatePropertySchema = insertPropertySchema.partial();
export type UpdateProperty = z.infer<typeof updatePropertySchema>;

export const inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertInquirySchema = createInsertSchema(inquiries).omit({ id: true, createdAt: true });
export type InsertInquiry = z.infer<typeof insertInquirySchema>;
export type Inquiry = typeof inquiries.$inferSelect;

export const featureVotes = pgTable("feature_votes", {
  featureKey: text("feature_key").primaryKey(),
  count: integer("count").notNull().default(0),
});
export type FeatureVote = typeof featureVotes.$inferSelect;

export const waitlistSignups = pgTable("waitlist_signups", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertWaitlistSignupSchema = createInsertSchema(waitlistSignups, {
  email: z.string().email("Please enter a valid email").max(254),
}).omit({ id: true, createdAt: true });
export type InsertWaitlistSignup = z.infer<typeof insertWaitlistSignupSchema>;
export type WaitlistSignup = typeof waitlistSignups.$inferSelect;
