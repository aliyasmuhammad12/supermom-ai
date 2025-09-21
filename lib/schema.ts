import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name"),
  phoneNumber: text("phone_number"), // for account recovery
  isTrialActive: boolean("is_trial_active").default(false),
  trialEndsAt: timestamp("trial_ends_at"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status").default("pending"), // pending, trial, active, past_due, canceled
  isAdmin: boolean("is_admin").default(false),
  // 2FA fields
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  twoFactorSecret: text("two_factor_secret"), // TOTP secret
  backupCodes: jsonb("backup_codes"), // array of backup codes for account recovery
  emailVerified: boolean("email_verified").default(false),
  phoneVerified: boolean("phone_verified").default(false),
  createdAt: timestamp("created_at").default(sql`NOW()`),
  updatedAt: timestamp("updated_at").default(sql`NOW()`)
});

export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull().unique(),
  children: jsonb("children"), // [{"name": "Emma", "age": 3, "notes": "loves dinosaurs"}]
  communicationStyle: text("communication_style"), // "warm and supportive", "direct and practical", "detailed explanations"
  parentingPhilosophy: text("parenting_philosophy"), // "gentle parenting", "structured", "flexible"
  familyContext: jsonb("family_context"), // {"household_size": 4, "work_situation": "work from home", "partner_support": true}
  dietaryRestrictions: jsonb("dietary_restrictions"), // ["gluten-free", "nut allergies"]
  interests: jsonb("interests"), // ["meal planning", "educational activities", "self-care"]
  recurringChallenges: jsonb("recurring_challenges"), // ["bedtime routines", "picky eating", "work-life balance"]
  goals: jsonb("goals"), // ["better sleep schedule", "more family time", "stress management"]
  timezone: text("timezone"), // "America/New_York"
  notes: text("notes"), // Free-form notes about the user's situation
  createdAt: timestamp("created_at").default(sql`NOW()`),
  updatedAt: timestamp("updated_at").default(sql`NOW()`)
});

export const conversations = pgTable("conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  isDemo: boolean("is_demo").default(false),
  deletedAt: timestamp("deleted_at"),
  createdAt: timestamp("created_at").default(sql`NOW()`),
  updatedAt: timestamp("updated_at").default(sql`NOW()`)
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  conversationId: varchar("conversation_id").references(() => conversations.id).notNull(),
  role: text("role").notNull(), // user, assistant
  content: text("content").notNull(),
  anonymizedContent: text("anonymized_content"), // content sent to Claude with PII removed
  deletedAt: timestamp("deleted_at"),
  createdAt: timestamp("created_at").default(sql`NOW()`)
});

export const systemPrompts = pgTable("system_prompts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  prompt: text("prompt").notNull(),
  isActive: boolean("is_active").default(false),
  createdAt: timestamp("created_at").default(sql`NOW()`),
  updatedAt: timestamp("updated_at").default(sql`NOW()`)
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  stripeCustomerId: true,
  stripeSubscriptionId: true,
  isTrialActive: true,
  trialEndsAt: true,
  subscriptionStatus: true,
  isAdmin: true
});

export const insertConversationSchema = createInsertSchema(conversations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true
}).extend({
  userId: z.string().optional(),
  isDemo: z.boolean().optional()
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
  deletedAt: true
}).extend({
  conversationId: z.string().optional(),
  anonymizedContent: z.string().nullable().optional()
});

export const insertSystemPromptSchema = createInsertSchema(systemPrompts).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true
}).extend({
  userId: z.string().optional(),
  children: z.array(z.object({
    name: z.string(),
    age: z.number(),
    notes: z.string().optional()
  })).optional(),
  communicationStyle: z.string().optional(),
  parentingPhilosophy: z.string().optional(),
  familyContext: z.object({
    household_size: z.number().optional(),
    work_situation: z.string().optional(),
    partner_support: z.boolean().optional(),
    location: z.string().optional()
  }).optional(),
  dietaryRestrictions: z.array(z.string()).optional(),
  interests: z.array(z.string()).optional(),
  recurringChallenges: z.array(z.string()).optional(),
  goals: z.array(z.string()).optional(),
  timezone: z.string().optional(),
  notes: z.string().optional()
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type LoginData = z.infer<typeof loginSchema>;

export type SystemPrompt = typeof systemPrompts.$inferSelect;
export type InsertSystemPrompt = z.infer<typeof insertSystemPromptSchema>;
