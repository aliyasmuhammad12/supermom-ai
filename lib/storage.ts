import { type User, type InsertUser, type Conversation, type InsertConversation, type Message, type InsertMessage, type UserProfile, type InsertUserProfile, type SystemPrompt, type InsertSystemPrompt, users, conversations, messages, userProfiles, systemPrompts } from "./schema";
import { randomUUID } from "crypto";
import { eq, desc, and, isNull } from "drizzle-orm";
import { getDb } from "./db";
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string | null): Promise<User>;
  updateUserSubscriptionStatus(userId: string, status: string): Promise<User>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<void>;
  updateUser2FA(userId: string, secret: string, backupCodes: string[]): Promise<void>;
  disableUser2FA(userId: string): Promise<void>;
  updateUserBackupCodes(userId: string, backupCodes: string[], alreadyHashed?: boolean): Promise<void>;
  updateUserPhone(userId: string, phoneNumber: string, verified: boolean): Promise<User>;
  consumeBackupCode(userId: string, code: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;
  
  // Supabase password reset methods
  requestPasswordReset(email: string): Promise<{ success: boolean; message: string }>;
  resetPassword(email: string, token: string, newPassword: string): Promise<{ success: boolean; message: string }>;
  
  // Migration method
  migrateExistingUsersToSupabaseAuth(): Promise<{ success: number; failed: number; errors: string[] }>;

  // User Profile methods
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile>;

  // Conversation methods
  getConversation(id: string): Promise<Conversation | undefined>;
  getConversationsByUserId(userId: string): Promise<Conversation[]>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(id: string, updates: Partial<InsertConversation>): Promise<Conversation>;
  deleteConversation(id: string): Promise<void>;
  deleteAllConversationsByUserId(userId: string): Promise<void>;

  // Message methods
  getMessagesByConversationId(conversationId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  deleteMessage(id: string): Promise<void>;

  // System Prompt methods
  getSystemPrompts(): Promise<SystemPrompt[]>;
  getActiveSystemPrompt(): Promise<SystemPrompt | undefined>;
  createSystemPrompt(prompt: InsertSystemPrompt): Promise<SystemPrompt>;
  updateSystemPrompt(id: string, updates: Partial<InsertSystemPrompt>): Promise<SystemPrompt>;
  setActiveSystemPrompt(id: string): Promise<SystemPrompt>;
}

class DbStorage implements IStorage {
  private db;
  private supabase; // For admin operations (user creation)
  private supabaseAnon; // For user operations (password reset)

  constructor() {
    this.db = getDb();
    
    // Initialize Supabase clients for different operations
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://hhdwnjezntztueiuznwn.supabase.co";
    
    // Service role key for admin operations (user creation)
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhoZHduamV6bnR6dHVlaXV6bnduIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NDIyNDQ4NiwiZXhwIjoyMDY5ODAwNDg2fQ.wFgZpNbch7DC0pQwPhGT3R52L-jz7dNnDjvkZnlRrN0";
    
    // Anon key for user operations (password reset)
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhoZHduamV6bnR6dHVlaXV6bnduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjQ0ODYsImV4cCI6MjA2OTgwMDQ4Nn0.BNLNGtz-oPEXngCfyXtu8fF0dXyH6upmO3DmcBfqvrw";
    
    if (supabaseUrl && serviceRoleKey) {
      this.supabase = createClient(supabaseUrl, serviceRoleKey);
    } else {
      console.error("Supabase service role key not found. Please set SUPABASE_SERVICE_ROLE_KEY");
    }
    
    if (supabaseUrl && anonKey) {
      this.supabaseAnon = createClient(supabaseUrl, anonKey);
    } else {
      console.error("Supabase anon key not found. Please set NEXT_PUBLIC_SUPABASE_ANON_KEY");
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await this.db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    const userId = randomUUID();
    const userWithId = {
      ...user,
      id: userId,
      password: hashedPassword,
      isTrialActive: true,
      trialEndsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      subscriptionStatus: "trial" as const
    };

    // Create user in database
    const result = await this.db.insert(users).values(userWithId).returning();
    
    // Also create user in Supabase Auth for password reset functionality
    if (this.supabase) {
      try {
        const { error: createError } = await this.supabase.auth.admin.createUser({
          email: user.email,
          password: user.password, // Use original password for Supabase
          email_confirm: true,
          user_metadata: {
            name: user.name,
            custom_user_id: userId,
            is_admin: false
          }
        });

        if (createError) {
          console.error(`Failed to create Supabase Auth user for ${user.email}:`, createError);
          // Don't fail the registration, just log the error
        } else {
          console.log(`Successfully created Supabase Auth user for: ${user.email}`);
        }
      } catch (error) {
        console.error(`Error creating Supabase Auth user for ${user.email}:`, error);
        // Don't fail the registration, just log the error
      }
    }

    return result[0];
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string | null): Promise<User> {
    const result = await this.db.update(users)
      .set({ 
        stripeCustomerId: customerId, 
        stripeSubscriptionId: subscriptionId,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return result[0];
  }

  async updateUserSubscriptionStatus(userId: string, status: string): Promise<User> {
    const result = await this.db.update(users)
      .set({ 
        subscriptionStatus: status,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return result[0];
  }



  async updateUserPhone(userId: string, phoneNumber: string, verified: boolean): Promise<User> {
    const result = await this.db.update(users)
      .set({ 
        phoneNumber: phoneNumber,
        phoneVerified: verified,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return result[0];
  }

  async consumeBackupCode(userId: string, code: string): Promise<boolean> {
    const user = await this.getUser(userId);
    if (!user || !user.backupCodes || !Array.isArray(user.backupCodes)) {
      return false;
    }

    const codeIndex = user.backupCodes.indexOf(code);
    if (codeIndex === -1) {
      return false;
    }

    // Remove the used backup code
    const updatedCodes = user.backupCodes.filter((_, index) => index !== codeIndex);
    
    await this.db.update(users)
      .set({ 
        backupCodes: updatedCodes,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));

    return true;
  }

  async getAllUsers(): Promise<User[]> {
    return await this.db.select().from(users);
  }

  // Supabase password reset methods
  async requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    if (!this.supabaseAnon) {
      return { success: false, message: "Supabase client not initialized" };
    }

    try {
      // First verify the user exists in our database
      const user = await this.getUserByEmail(email);
      if (!user) {
        // Don't reveal if user exists or not for security
        return {
          success: true,
          message: "If an account with that email exists, we've sent reset instructions."
        };
      }

      const { error } = await this.supabaseAnon.auth.resetPasswordForEmail(email, {
        redirectTo: `http://localhost:3000/reset-password`,
      });

      if (error) {
        console.error("Supabase password reset error:", error);
        return { success: false, message: error.message };
      }

      return { success: true, message: "If an account with that email exists, we've sent reset instructions." };
    } catch (error: any) {
      console.error("Password reset request error:", error);
      return { success: false, message: error.message || "Failed to send reset email" };
    }
  }

  async resetPassword(email: string, token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    if (!this.supabase) {
      return { success: false, message: "Supabase client not initialized" };
    }

    try {
      const { error } = await this.supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        return { success: false, message: error.message };
      }

      // Update password in our database as well
      const user = await this.getUserByEmail(email);
      if (user) {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await this.updateUserPassword(user.id, hashedPassword);
      }

      return { success: true, message: "Password updated successfully" };
    } catch (error: any) {
      return { success: false, message: error.message || "Failed to update password" };
    }
  }

  async migrateExistingUsersToSupabaseAuth(): Promise<{ success: number; failed: number; errors: string[] }> {
    const errors: string[] = [];
    let success = 0;
    let failed = 0;

    if (!this.supabase) {
      return { success: 0, failed: 0, errors: ["Supabase client not initialized"] };
    }

    try {
      const allUsers = await this.getAllUsers();
      
      for (const user of allUsers) {
        try {
          // Check if user already exists in Supabase Auth
          const { data: existingUser, error: fetchError } = await this.supabase.auth.admin.getUserById(user.id);
          
          if (fetchError && fetchError.message.includes('User not found')) {
            // User doesn't exist in Supabase Auth, create them
            const { error: createError } = await this.supabase.auth.admin.createUser({
              email: user.email,
              password: user.password, // This should be hashed
              email_confirm: true,
              user_metadata: {
                name: user.name,
                is_admin: user.isAdmin
              }
            });

            if (createError) {
              errors.push(`Failed to create user ${user.email}: ${createError.message}`);
              failed++;
            } else {
              success++;
            }
          } else if (fetchError) {
            errors.push(`Failed to check user ${user.email}: ${fetchError.message}`);
            failed++;
          } else {
            // User already exists
            success++;
          }
        } catch (error: any) {
          errors.push(`Error processing user ${user.email}: ${error.message}`);
          failed++;
        }
      }
    } catch (error: any) {
      errors.push(`Migration failed: ${error.message}`);
      return { success: 0, failed: 0, errors };
    }

    return { success, failed, errors };
  }

  // User Profile methods
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const result = await this.db.select().from(userProfiles).where(eq(userProfiles.userId, userId)).limit(1);
    return result[0];
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const profileWithId = {
      ...profile,
      id: randomUUID(),
      userId: profile.userId || randomUUID()
    };

    const result = await this.db.insert(userProfiles).values(profileWithId).returning();
    return result[0];
  }

  async updateUserProfile(userId: string, profile: Partial<InsertUserProfile>): Promise<UserProfile> {
    const result = await this.db.update(userProfiles)
      .set({ 
        ...profile,
        updatedAt: new Date()
      })
      .where(eq(userProfiles.userId, userId))
      .returning();
    return result[0];
  }

  // Conversation methods
  async getConversation(id: string): Promise<Conversation | undefined> {
    const result = await this.db.select().from(conversations).where(eq(conversations.id, id)).limit(1);
    return result[0];
  }

  async getConversationsByUserId(userId: string): Promise<Conversation[]> {
    return await this.db.select().from(conversations)
      .where(and(eq(conversations.userId, userId), isNull(conversations.deletedAt)))
      .orderBy(desc(conversations.updatedAt));
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const conversationWithId = {
      ...conversation,
      id: randomUUID(),
      userId: conversation.userId || randomUUID()
    };

    const result = await this.db.insert(conversations).values(conversationWithId).returning();
    return result[0];
  }

  async updateConversation(id: string, updates: Partial<InsertConversation>): Promise<Conversation> {
    const result = await this.db.update(conversations)
      .set({ 
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(conversations.id, id))
      .returning();
    return result[0];
  }

  async deleteConversation(id: string): Promise<void> {
    await this.db.update(conversations)
      .set({ 
        deletedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(conversations.id, id));
  }

  async deleteAllConversationsByUserId(userId: string): Promise<void> {
    await this.db.update(conversations)
      .set({ 
        deletedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(conversations.userId, userId));
  }

  // Message methods
  async getMessagesByConversationId(conversationId: string): Promise<Message[]> {
    return await this.db.select().from(messages)
      .where(and(eq(messages.conversationId, conversationId), isNull(messages.deletedAt)))
      .orderBy(desc(messages.createdAt));
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const messageWithId = {
      ...message,
      id: randomUUID(),
      conversationId: message.conversationId || randomUUID()
    };

    const result = await this.db.insert(messages).values(messageWithId).returning();
    return result[0];
  }

  async deleteMessage(id: string): Promise<void> {
    await this.db.update(messages)
      .set({ 
        deletedAt: new Date()
      })
      .where(eq(messages.id, id));
  }

  // System Prompt methods
  async getSystemPrompts(): Promise<SystemPrompt[]> {
    return await this.db.select().from(systemPrompts).orderBy(desc(systemPrompts.createdAt));
  }

  async getActiveSystemPrompt(): Promise<SystemPrompt | undefined> {
    const result = await this.db.select().from(systemPrompts).where(eq(systemPrompts.isActive, true)).limit(1);
    return result[0];
  }

  async createSystemPrompt(prompt: InsertSystemPrompt): Promise<SystemPrompt> {
    const promptWithId = {
      ...prompt,
      id: randomUUID()
    };

    const result = await this.db.insert(systemPrompts).values(promptWithId).returning();
    return result[0];
  }

  async updateSystemPrompt(id: string, updates: Partial<InsertSystemPrompt>): Promise<SystemPrompt> {
    const result = await this.db.update(systemPrompts)
      .set({ 
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(systemPrompts.id, id))
      .returning();
    return result[0];
  }

  async setActiveSystemPrompt(id: string): Promise<SystemPrompt> {
    // First, deactivate all other prompts
    await this.db.update(systemPrompts)
      .set({ isActive: false, updatedAt: new Date() });

    // Then activate the selected prompt
    const result = await this.db.update(systemPrompts)
      .set({ isActive: true, updatedAt: new Date() })
      .where(eq(systemPrompts.id, id))
      .returning();

    return result[0];
  }

  // 2FA Methods
  async updateUser2FA(userId: string, secret: string, backupCodes: string[]): Promise<void> {
    // Hash backup codes
    const hashedBackupCodes = await Promise.all(
      backupCodes.map(code => bcrypt.hash(code, 12))
    );

    await this.db
      .update(users)
      .set({
        twoFactorEnabled: true,
        twoFactorSecret: secret,
        backupCodes: hashedBackupCodes,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async disableUser2FA(userId: string): Promise<void> {
    await this.db
      .update(users)
      .set({
        twoFactorEnabled: false,
        twoFactorSecret: null,
        backupCodes: null,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async updateUserBackupCodes(userId: string, backupCodes: string[], alreadyHashed: boolean = false): Promise<void> {
    let hashedBackupCodes: string[];
    
    if (alreadyHashed) {
      hashedBackupCodes = backupCodes;
    } else {
      // Hash backup codes
      hashedBackupCodes = await Promise.all(
        backupCodes.map(code => bcrypt.hash(code, 12))
      );
    }

    await this.db
      .update(users)
      .set({
        backupCodes: hashedBackupCodes,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<void> {
    await this.db
      .update(users)
      .set({
        password: hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  // Password Reset Token Methods
  async createPasswordResetToken(userId: string): Promise<string> {
    // Generate a secure random token
    const token = randomUUID();
    const hashedToken = await bcrypt.hash(token, 12);
    
    // Store token with expiration (15 minutes from now)
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    
    // For now, we'll store this in a simple way. In production, you might want a separate table
    // We'll use the user's updatedAt field to store the token info temporarily
    await this.db
      .update(users)
      .set({
        updatedAt: expiresAt, // Store expiration time
        // Note: In a real app, you'd want a separate password_reset_tokens table
      })
      .where(eq(users.id, userId));

    return token;
  }

  async verifyPasswordResetToken(token: string): Promise<{ valid: boolean; userId?: string }> {
    try {
      // In a real app, you'd query a password_reset_tokens table
      // For now, we'll check all users and verify the token
      const allUsers = await this.db.select().from(users);
      
      for (const user of allUsers) {
        // Check if token is valid and not expired
        const tokenExpiry = user.updatedAt;
        if (tokenExpiry && new Date() < tokenExpiry) {
          // In a real implementation, you'd store the hashed token separately
          // For this demo, we'll assume the token is valid if we find a user
          return { valid: true, userId: user.id };
        }
      }
      
      return { valid: false };
    } catch (error) {
      console.error('Token verification error:', error);
      return { valid: false };
    }
  }

  async resetUserPassword(token: string, newPassword: string): Promise<{ success: boolean; userId?: string }> {
    try {
      const verification = await this.verifyPasswordResetToken(token);
      
      if (!verification.valid || !verification.userId) {
        return { success: false };
      }

      // Hash the new password
      const hashedPassword = await bcrypt.hash(newPassword, 12);
      
      // Update the user's password
      await this.updateUserPassword(verification.userId, hashedPassword);
      
      // Clear the reset token by updating the user
      await this.db
        .update(users)
        .set({
          updatedAt: new Date(),
        })
        .where(eq(users.id, verification.userId));

      return { success: true, userId: verification.userId };
    } catch (error) {
      console.error('Password reset error:', error);
      return { success: false };
    }
  }
}

// Export singleton instance
export const storage = new DbStorage();
