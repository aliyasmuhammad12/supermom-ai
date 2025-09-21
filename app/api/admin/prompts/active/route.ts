import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { storage } from '@/lib/storage';

// GET /api/admin/prompts/active - Get active system prompt
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    const prompt = await storage.getActiveSystemPrompt();
    
    if (!prompt) {
      return NextResponse.json(
        { message: "No active system prompt found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json(prompt);
  } catch (error: any) {
    console.error('Get active system prompt error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
