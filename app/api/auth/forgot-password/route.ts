import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;
    
    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    const result = await storage.requestPasswordReset(email);
    console.log("Password reset result:", result);
    
    if (result.success) {
      return NextResponse.json({ 
        success: true, 
        message: result.message
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        message: result.message 
      }, { status: 400 });
    }
  } catch (error: any) {
    console.error("Forgot password route error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
