import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { requireAuth } from '@/lib/auth';
import { insertUserProfileSchema } from '@/lib/schema';

// GET /api/user/profile - Get user profile
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const userId = user.id;
    
    const profile = await storage.getUserProfile(userId);
    
    if (!profile) {
      return NextResponse.json(
        { message: "Profile not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(profile);
  } catch (error: any) {
    console.error('Get profile error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/user/profile - Create or update user profile
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const user = await requireAuth(request);
    const userId = user.id;
    
    // Validate the profile data
    const validatedData = insertUserProfileSchema.parse(body);
    
    // Check if profile already exists
    const existingProfile = await storage.getUserProfile(userId);
    
    let profile;
    if (existingProfile) {
      // Update existing profile
      profile = await storage.updateUserProfile(userId, validatedData);
    } else {
      // Create new profile
      profile = await storage.createUserProfile({
        ...validatedData,
        userId: userId
      });
    }

    return NextResponse.json(profile);
  } catch (error: any) {
    console.error('Create/update profile error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// PATCH /api/user/profile - Update user profile
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const user = await requireAuth(request);
    const userId = user.id;
    
    const profile = await storage.updateUserProfile(userId, body);
    
    return NextResponse.json(profile);
  } catch (error: any) {
    console.error('Update profile error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
