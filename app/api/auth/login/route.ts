import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { createSession, setSessionCookie } from '@/lib/auth';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = loginSchema.parse(body);

    // Find user by email
    const user = await storage.getUserByEmail(validatedData.email);
    if (!user) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Invalid credentials" 
        },
        { status: 401 }
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(validatedData.password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Invalid credentials" 
        },
        { status: 401 }
      );
    }

    // Check if user has active trial or subscription
    const now = new Date();
    const hasActiveTrial = user.isTrialActive && user.trialEndsAt && user.trialEndsAt > now;
    const hasActiveSubscription = user.subscriptionStatus === 'active';

    if (!hasActiveTrial && !hasActiveSubscription) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Your trial has expired. Please subscribe to continue.",
          requiresSubscription: true
        },
        { status: 403 }
      );
    }

    // Create session
    const sessionToken = await createSession(user.id);
    
    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isTrialActive: user.isTrialActive,
        trialEndsAt: user.trialEndsAt,
        subscriptionStatus: user.subscriptionStatus,
        isAdmin: user.isAdmin,
        twoFactorEnabled: user.twoFactorEnabled,
      }
    });
    
    // Set session cookie
    setSessionCookie(response, sessionToken);
    
    return response;

  } catch (error: any) {
    console.error('Login error:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false, 
          message: "Validation error",
          errors: error.errors 
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.message || "Internal server error" 
      },
      { status: 500 }
    );
  }
}
