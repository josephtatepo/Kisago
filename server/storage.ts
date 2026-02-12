import { eq, ilike, and } from "drizzle-orm";
import { db } from "./db";
import { properties, inquiries, type Property, type InsertProperty, type Inquiry, type InsertInquiry } from "@shared/schema";

export interface IStorage {
  getProperties(country?: string, search?: string): Promise<Property[]>;
  getProperty(id: number): Promise<Property | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  createInquiry(inquiry: InsertInquiry): Promise<Inquiry>;
  getLatestProperties(limit?: number): Promise<Property[]>;
  getSimilarProperties(propertyId: number, country: string, limit?: number): Promise<Property[]>;
}

export class DatabaseStorage implements IStorage {
  async getProperties(country?: string, search?: string): Promise<Property[]> {
    const conditions = [];
    if (country) conditions.push(eq(properties.country, country));
    if (search) conditions.push(ilike(properties.title, `%${search}%`));

    if (conditions.length > 0) {
      return db.select().from(properties).where(and(...conditions));
    }
    return db.select().from(properties);
  }

  async getProperty(id: number): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.id, id));
    return property;
  }

  async createProperty(property: InsertProperty): Promise<Property> {
    const [created] = await db.insert(properties).values(property).returning();
    return created;
  }

  async createInquiry(inquiry: InsertInquiry): Promise<Inquiry> {
    const [created] = await db.insert(inquiries).values(inquiry).returning();
    return created;
  }

  async getLatestProperties(limit = 6): Promise<Property[]> {
    return db.select().from(properties).limit(limit);
  }

  async getSimilarProperties(propertyId: number, country: string, limit = 3): Promise<Property[]> {
    const results = await db
      .select()
      .from(properties)
      .where(and(eq(properties.country, country)))
      .limit(limit + 1);
    return results.filter(p => p.id !== propertyId).slice(0, limit);
  }
}

export const storage = new DatabaseStorage();
