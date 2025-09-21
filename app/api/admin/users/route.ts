import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { storage } from '@/lib/storage';

// GET /api/admin/users - Get all users (admin only)
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    
    const users = await storage.getAllUsers();
    
    // Remove sensitive information before returning
    const safeUsers = users.map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      isTrialActive: user.isTrialActive,
      trialEndsAt: user.trialEndsAt,
      subscriptionStatus: user.subscriptionStatus,
      isAdmin: user.isAdmin,
      twoFactorEnabled: user.twoFactorEnabled,
      emailVerified: user.emailVerified,
      phoneVerified: user.phoneVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }));
    
    return NextResponse.json(safeUsers);
  } catch (error: any) {
    console.error('Get admin users error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
