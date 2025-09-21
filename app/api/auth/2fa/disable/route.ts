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

    // Disable 2FA for the user
    await storage.disableUser2FA(user.id);

    return NextResponse.json({
      success: true,
      message: "2FA disabled successfully"
    });

  } catch (error: any) {
    console.error('2FA disable error:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Failed to disable 2FA" 
    }, { status: 500 });
  }
}
