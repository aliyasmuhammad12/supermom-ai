import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { storage } from '@/lib/storage';
import { getUserFromSession } from '@/lib/auth';
import { z } from 'zod';

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters")
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromSession(request);
    if (!user) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { currentPassword, newPassword } = changePasswordSchema.parse(body);

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return NextResponse.json({ 
        success: false, 
        message: "Current password is incorrect" 
      }, { status: 400 });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await storage.updateUserPassword(user.id, hashedNewPassword);

    return NextResponse.json({
      success: true,
      message: "Password updated successfully"
    });

  } catch (error: any) {
    console.error('Change password error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        success: false, 
        message: error.errors[0].message 
      }, { status: 400 });
    }
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Failed to update password" 
    }, { status: 500 });
  }
}
