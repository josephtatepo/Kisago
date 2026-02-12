import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, date, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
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

export const insertPropertySchema = createInsertSchema(properties).omit({ id: true });
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof properties.$inferSelect;

export const inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
});

export const insertInquirySchema = createInsertSchema(inquiries).omit({ id: true });
export type InsertInquiry = z.infer<typeof insertInquirySchema>;
export type Inquiry = typeof inquiries.$inferSelect;
