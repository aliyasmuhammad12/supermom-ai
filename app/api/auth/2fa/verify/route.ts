import { NextRequest, NextResponse } from 'next/server';
import { authenticator } from 'otplib';
import { storage } from '@/lib/storage';
import { getUserFromSession } from '@/lib/auth';
import { z } from 'zod';

const verifySchema = z.object({
  token: z.string().length(6, "Token must be 6 digits"),
  secret: z.string().optional() // For setup verification
});

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromSession(request);
    if (!user) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { token, secret } = verifySchema.parse(body);

    let verificationSecret = secret;
    let isSetup = false;

    // If secret is provided, this is a setup verification
    if (secret) {
      verificationSecret = secret;
      isSetup = true;
    } else if (user.twoFactorEnabled && user.twoFactorSecret) {
      verificationSecret = user.twoFactorSecret;
    } else {
      return NextResponse.json({ 
        success: false, 
        message: "No 2FA secret found" 
      }, { status: 400 });
    }

    // Verify the token
    const verified = authenticator.verify({
      token,
      secret: verificationSecret,
      window: 2 // Allow 2 time steps before/after current time
    });

    if (!verified) {
      return NextResponse.json({ 
        success: false, 
        message: "Invalid verification code" 
      }, { status: 400 });
    }

    // If this is a setup verification, enable 2FA and generate backup codes
    if (isSetup) {
      const backupCodes = Array.from({ length: 8 }, () => 
        Math.random().toString(36).substr(2, 8).toUpperCase()
      );

      // Enable 2FA for the user
      await storage.updateUser2FA(user.id, verificationSecret, backupCodes);

      return NextResponse.json({
        success: true,
        message: "2FA enabled successfully",
        backupCodes
      });
    }

    return NextResponse.json({
      success: true,
      message: "Verification successful"
    });

  } catch (error: any) {
    console.error('2FA verification error:', error);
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
