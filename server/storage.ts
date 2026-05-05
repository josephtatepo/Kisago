import { eq, ilike, and, desc, sql } from "drizzle-orm";
import { db } from "./db";
import {
  properties,
  inquiries,
  users,
  featureVotes,
  waitlistSignups,
  type Property,
  type InsertProperty,
  type UpdateProperty,
  type Inquiry,
  type InsertInquiry,
  type User,
  type WaitlistSignup,
  type InsertWaitlistSignup,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUserById(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUserWithPassword(input: { email: string; name: string; passwordHash: string }): Promise<User>;
  upsertGoogleUser(input: { googleId: string; email: string; name: string; avatarUrl: string | null }): Promise<User>;

  // Properties
  getProperties(country?: string, search?: string): Promise<Property[]>;
  getProperty(id: number): Promise<Property | undefined>;
  createProperty(property: InsertProperty, ownerId: string): Promise<Property>;
  updateProperty(id: number, ownerId: string, patch: UpdateProperty): Promise<Property | undefined>;
  deleteProperty(id: number, ownerId: string): Promise<boolean>;
  getPropertiesByOwner(ownerId: string): Promise<Property[]>;
  getLatestProperties(limit?: number): Promise<Property[]>;
  getSimilarProperties(propertyId: number, country: string, limit?: number): Promise<Property[]>;

  // Inquiries
  createInquiry(inquiry: InsertInquiry): Promise<Inquiry>;
  getInquiriesForOwner(ownerId: string): Promise<(Inquiry & { propertyTitle: string })[]>;

  // Feature votes
  getAllFeatureVotes(): Promise<Record<string, number>>;
  changeFeatureVote(featureKey: string, delta: 1 | -1): Promise<number>;

  // Waitlist
  createWaitlistSignup(input: InsertWaitlistSignup): Promise<{ signup: WaitlistSignup; alreadyExisted: boolean }>;
  getWaitlistCount(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUserById(id: string): Promise<User | undefined> {
    const [u] = await db.select().from(users).where(eq(users.id, id));
    return u;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [u] = await db.select().from(users).where(eq(users.email, email));
    return u;
  }

  async createUserWithPassword(input: { email: string; name: string; passwordHash: string }): Promise<User> {
    const [u] = await db
      .insert(users)
      .values({ email: input.email, name: input.name, passwordHash: input.passwordHash })
      .returning();
    return u;
  }

  async upsertGoogleUser(input: {
    googleId: string;
    email: string;
    name: string;
    avatarUrl: string | null;
  }): Promise<User> {
    // 1) Match by googleId
    const [byGoogle] = await db.select().from(users).where(eq(users.googleId, input.googleId));
    if (byGoogle) {
      const [updated] = await db
        .update(users)
        .set({ name: input.name, avatarUrl: input.avatarUrl ?? byGoogle.avatarUrl })
        .where(eq(users.id, byGoogle.id))
        .returning();
      return updated;
    }
    // 2) Match by email — link Google to existing email account
    const [byEmail] = await db.select().from(users).where(eq(users.email, input.email));
    if (byEmail) {
      const [linked] = await db
        .update(users)
        .set({
          googleId: input.googleId,
          avatarUrl: byEmail.avatarUrl ?? input.avatarUrl,
          name: byEmail.name || input.name,
        })
        .where(eq(users.id, byEmail.id))
        .returning();
      return linked;
    }
    // 3) Create new
    const [created] = await db
      .insert(users)
      .values({
        email: input.email,
        name: input.name,
        googleId: input.googleId,
        avatarUrl: input.avatarUrl,
      })
      .returning();
    return created;
  }

  // Properties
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

  async createProperty(property: InsertProperty, ownerId: string): Promise<Property> {
    const [created] = await db.insert(properties).values({ ...property, ownerId }).returning();
    return created;
  }

  async updateProperty(id: number, ownerId: string, patch: UpdateProperty): Promise<Property | undefined> {
    const [updated] = await db
      .update(properties)
      .set(patch)
      .where(and(eq(properties.id, id), eq(properties.ownerId, ownerId)))
      .returning();
    return updated;
  }

  async deleteProperty(id: number, ownerId: string): Promise<boolean> {
    const deleted = await db
      .delete(properties)
      .where(and(eq(properties.id, id), eq(properties.ownerId, ownerId)))
      .returning({ id: properties.id });
    return deleted.length > 0;
  }

  async getPropertiesByOwner(ownerId: string): Promise<Property[]> {
    return db.select().from(properties).where(eq(properties.ownerId, ownerId)).orderBy(desc(properties.id));
  }

  async createInquiry(inquiry: InsertInquiry): Promise<Inquiry> {
    const [created] = await db.insert(inquiries).values(inquiry).returning();
    return created;
  }

  async getLatestProperties(limit = 6): Promise<Property[]> {
    return db.select().from(properties).orderBy(desc(properties.id)).limit(limit);
  }

  async getSimilarProperties(propertyId: number, country: string, limit = 3): Promise<Property[]> {
    const results = await db
      .select()
      .from(properties)
      .where(and(eq(properties.country, country)))
      .limit(limit + 1);
    return results.filter((p) => p.id !== propertyId).slice(0, limit);
  }

  async getAllFeatureVotes(): Promise<Record<string, number>> {
    const rows = await db.select().from(featureVotes);
    const out: Record<string, number> = {};
    for (const r of rows) out[r.featureKey] = r.count;
    return out;
  }

  async changeFeatureVote(featureKey: string, delta: 1 | -1): Promise<number> {
    // Upsert: if missing, insert with max(delta, 0); else add delta but never go below 0
    const [row] = await db
      .insert(featureVotes)
      .values({ featureKey, count: Math.max(0, delta) })
      .onConflictDoUpdate({
        target: featureVotes.featureKey,
        set: { count: sql`GREATEST(0, ${featureVotes.count} + ${delta})` },
      })
      .returning();
    return row.count;
  }

  async createWaitlistSignup(
    input: InsertWaitlistSignup,
  ): Promise<{ signup: WaitlistSignup; alreadyExisted: boolean }> {
    const email = input.email.toLowerCase().trim();
    // Atomic upsert: insert if missing, do nothing on conflict. Then read back
    // either the freshly-inserted row or the pre-existing one. This avoids the
    // read-then-insert race where two concurrent submissions of the same email
    // could otherwise crash on the unique constraint.
    const [inserted] = await db
      .insert(waitlistSignups)
      .values({ email })
      .onConflictDoNothing({ target: waitlistSignups.email })
      .returning();
    if (inserted) return { signup: inserted, alreadyExisted: false };
    const [existing] = await db.select().from(waitlistSignups).where(eq(waitlistSignups.email, email));
    return { signup: existing, alreadyExisted: true };
  }

  async getWaitlistCount(): Promise<number> {
    const [row] = await db.select({ count: sql<number>`count(*)::int` }).from(waitlistSignups);
    return row?.count ?? 0;
  }

  async getInquiriesForOwner(ownerId: string): Promise<(Inquiry & { propertyTitle: string })[]> {
    const rows = await db
      .select({
        id: inquiries.id,
        propertyId: inquiries.propertyId,
        fullName: inquiries.fullName,
        email: inquiries.email,
        message: inquiries.message,
        createdAt: inquiries.createdAt,
        propertyTitle: properties.title,
      })
      .from(inquiries)
      .innerJoin(properties, eq(inquiries.propertyId, properties.id))
      .where(eq(properties.ownerId, ownerId))
      .orderBy(desc(inquiries.createdAt));
    return rows;
  }
}

export const storage = new DatabaseStorage();
