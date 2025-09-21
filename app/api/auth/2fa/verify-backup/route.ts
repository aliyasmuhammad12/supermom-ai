import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { createSession, setSessionCookie } from '@/lib/auth';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const verifyBackupSchema = z.object({
  email: z.string().email(),
  code: z.string().min(6, "Backup code must be at least 6 characters")
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, code } = verifyBackupSchema.parse(body);

    // Get user by email
    const user = await storage.getUserByEmail(email);
    if (!user) {
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
    }

    if (!user.twoFactorEnabled || !user.backupCodes) {
      return NextResponse.json({ success: false, message: "No backup codes available" }, { status: 400 });
    }

    // Check if the provided code matches any of the hashed backup codes
    const backupCodes = Array.isArray(user.backupCodes) ? user.backupCodes : [];
    let validCode = false;
    let usedCodeIndex = -1;

    for (let i = 0; i < backupCodes.length; i++) {
      if (await bcrypt.compare(code, backupCodes[i])) {
        validCode = true;
        usedCodeIndex = i;
        break;
      }
    }

    if (!validCode) {
      return NextResponse.json({ 
        success: false, 
        message: "Invalid backup code" 
      }, { status: 401 });
    }

    // Remove the used backup code
    const updatedBackupCodes = backupCodes.filter((_, index) => index !== usedCodeIndex);
    await storage.updateUserBackupCodes(user.id, updatedBackupCodes, true);

    // Create session
    const session = await createSession(user.id);
    
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isAdmin: user.isAdmin,
        twoFactorEnabled: user.twoFactorEnabled
      }
    });

    // Set session cookie
    setSessionCookie(response, session.id);

    return response;

  } catch (error: any) {
    console.error('Backup code verification error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ 
        success: false, 
        message: error.errors[0].message 
      }, { status: 400 });
    }
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Verification failed" 
    }, { status: 500 });
  }
}
