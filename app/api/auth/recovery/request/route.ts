import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { sendPasswordResetEmail } from '@/lib/email';
import { z } from 'zod';

const requestSchema = z.object({
  email: z.string().email("Please enter a valid email address")
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = requestSchema.parse(body);

    // Check if user exists
    const user = await storage.getUserByEmail(email);
    if (!user) {
      // Don't reveal if email exists or not for security
      return NextResponse.json({
        success: true,
        message: "If an account with that email exists, we've sent password reset instructions."
      });
    }

    // Generate reset token
    const resetToken = await storage.createPasswordResetToken(user.id);

    // Send password reset email
    const emailSent = await sendPasswordResetEmail(user.email, resetToken);
    
    if (!emailSent) {
      return NextResponse.json({
        success: false,
        message: "Failed to send reset email. Please try again."
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: "If an account with that email exists, we've sent password reset instructions."
    });

  } catch (error: any) {
    console.error('Password reset request error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        message: error.errors[0].message
      }, { status: 400 });
    }
    return NextResponse.json({
      success: false,
      message: "An unexpected error occurred"
    }, { status: 500 });
  }
}
