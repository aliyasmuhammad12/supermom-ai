import { NextRequest, NextResponse } from 'next/server';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { storage } from '@/lib/storage';
import { getUserFromSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromSession(request);
    if (!user) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    if (user.twoFactorEnabled) {
      return NextResponse.json({ success: false, message: "2FA is already enabled" }, { status: 400 });
    }

    // Generate a new secret
    const secret = authenticator.generateSecret();
    
    // Create the service name for the QR code
    const serviceName = 'SuperMomAI';
    const accountName = user.email;
    
    // Generate the OTP URL
    const otpauth = authenticator.keyuri(accountName, serviceName, secret);
    
    // Generate QR code as data URL
    const qrCodeUrl = await QRCode.toDataURL(otpauth);

    // Store the secret temporarily (in a real app, you might want to store this in a temporary cache)
    // For now, we'll store it in the user's session or a temporary field
    // This will be verified and then permanently stored when the user verifies their first code

    return NextResponse.json({
      success: true,
      qrCodeUrl,
      secret, // Only for development - remove in production
      manualEntryKey: secret
    });

  } catch (error: any) {
    console.error('2FA setup error:', error);
    return NextResponse.json({ 
      success: false, 
      message: error.message || "Failed to setup 2FA" 
    }, { status: 500 });
  }
}
