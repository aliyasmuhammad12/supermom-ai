import { NextRequest, NextResponse } from 'next/server';
import { storage } from './storage';
import { cookies } from 'next/headers';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  isTrialActive: boolean;
  trialEndsAt?: Date;
  subscriptionStatus: string;
  isAdmin: boolean;
  twoFactorEnabled: boolean;
}

export async function getCurrentUser(request: NextRequest): Promise<AuthUser | null> {
  try {
    // Get session token from cookies
    const sessionToken = request.cookies.get('session-token')?.value;
    
    if (!sessionToken) {
      return null;
    }

    // In a real implementation, you'd verify the JWT token here
    // For now, we'll use a simple approach with the user ID in the token
    const userId = sessionToken; // This should be extracted from JWT in production
    
    const user = await storage.getUser(userId);
    
    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name || undefined,
      isTrialActive: user.isTrialActive,
      trialEndsAt: user.trialEndsAt,
      subscriptionStatus: user.subscriptionStatus,
      isAdmin: user.isAdmin,
      twoFactorEnabled: user.twoFactorEnabled
    };
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

export async function requireAuth(request: NextRequest): Promise<AuthUser> {
  const user = await getCurrentUser(request);
  
  if (!user) {
    throw new Error('Authentication required');
  }
  
  return user;
}

export async function requireAdmin(request: NextRequest): Promise<AuthUser> {
  const user = await requireAuth(request);
  
  if (!user.isAdmin) {
    throw new Error('Admin access required');
  }
  
  return user;
}

export async function createSession(userId: string): Promise<string> {
  // In a real implementation, you'd create a JWT token here
  // For now, we'll use the user ID as a simple session token
  return userId;
}

export async function destroySession(): Promise<void> {
  // In a real implementation, you'd invalidate the JWT token
  // For now, we'll rely on the client to clear the cookie
}

// Helper function to set session cookie
export function setSessionCookie(response: NextResponse, sessionToken: string) {
  response.cookies.set('session-token', sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 // 7 days
  });
}

// Helper function to clear session cookie
export function clearSessionCookie(response: NextResponse) {
  response.cookies.set('session-token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0
  });
}
