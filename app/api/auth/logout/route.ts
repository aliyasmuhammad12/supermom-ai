import { NextRequest, NextResponse } from 'next/server';
import { destroySession, clearSessionCookie } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Destroy session
    await destroySession();
    
    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully"
    });
    
    // Clear session cookie
    clearSessionCookie(response);
    
    return response;
  } catch (error: any) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: error.message || "Internal server error" 
      },
      { status: 500 }
    );
  }
}
