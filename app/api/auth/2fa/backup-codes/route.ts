import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { getUserFromSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromSession(request);
    if (!user) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    if (!user.twoFactorEnabled) {
      return NextResponse.json({ success: false, message: "2FA is not enabled" }, { status: 400 });
    }

    // Generate new backup codes
    const backupCodes = Array.from({ length: 8 }, () => 
      Math.random().toString(36).substr(2, 8).toUpperCase()
    );

    // Update the user's backup codes
    await storage.updateUserBackupCodes(user.id, backupCodes);

    return NextResponse.json({
      success: true,
      backupCodes
    });

  } catch (error: any) {
    console.error('Backup codes generation error:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Failed to generate backup codes" 
    }, { status: 500 });
  }
}
