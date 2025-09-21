import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { z } from 'zod';

const resetSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters")
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, password } = resetSchema.parse(body);

    // Reset the user's password
    const result = await storage.resetUserPassword(token, password);

    if (!result.success) {
      return NextResponse.json({
        success: false,
        message: "Invalid or expired reset token"
      }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      message: "Password has been reset successfully"
    });

  } catch (error: any) {
    console.error('Password reset error:', error);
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
