import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { z } from 'zod';

const verifySchema = z.object({
  token: z.string().min(1, "Token is required")
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = verifySchema.parse(body);

    // Verify the reset token
    const verification = await storage.verifyPasswordResetToken(token);

    if (!verification.valid) {
      return NextResponse.json({
        success: false,
        message: "Invalid or expired reset token"
      }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Token is valid"
    });

  } catch (error: any) {
    console.error('Token verification error:', error);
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
