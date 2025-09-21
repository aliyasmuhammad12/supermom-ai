import { NextRequest, NextResponse } from 'next/server';
import { authenticator } from 'otplib';
import { storage } from '@/lib/storage';
import { createSession, setSessionCookie } from '@/lib/auth';
import { z } from 'zod';

const verifyLoginSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6, "Code must be 6 digits")
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, code } = verifyLoginSchema.parse(body);

    // Get user by email
    const user = await storage.getUserByEmail(email);
    if (!user) {
      return NextResponse.json({ success: false, message: "Invalid credentials" }, { status: 401 });
    }

    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      return NextResponse.json({ success: false, message: "2FA not enabled" }, { status: 400 });
    }

    // Verify the TOTP code
    const verified = authenticator.verify({
      token: code,
      secret: user.twoFactorSecret,
      window: 2
    });

    if (!verified) {
      return NextResponse.json({ success: false, message: "Invalid verification code" }, { status: 401 });
    }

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
    console.error('2FA login verification error:', error);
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
