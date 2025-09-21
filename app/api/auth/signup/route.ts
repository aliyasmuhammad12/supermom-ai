import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { insertUserSchema } from '@/lib/schema';
import { z } from 'zod';

const signupSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = signupSchema.parse(body);

    // Check if user already exists
    const existingUser = await storage.getUserByEmail(validatedData.email);
    if (existingUser) {
      return NextResponse.json(
        { 
          success: false, 
          message: "User already exists",
          shouldLogin: true,
          existingUser: true
        },
        { status: 400 }
      );
    }

    // Create new user
    const newUser = await storage.createUser({
      email: validatedData.email,
      password: validatedData.password,
      name: validatedData.name,
    });

    // Return success response
    return NextResponse.json({
      success: true,
      message: "Account created successfully",
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        isTrialActive: newUser.isTrialActive,
        trialEndsAt: newUser.trialEndsAt,
      }
    });

  } catch (error: any) {
    console.error('Signup error:', error);
    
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
