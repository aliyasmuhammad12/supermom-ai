import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { storage } from '@/lib/storage';
import { insertSystemPromptSchema } from '@/lib/schema';

// GET /api/admin/prompts - Get all system prompts
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    const prompts = await storage.getSystemPrompts();
    
    return NextResponse.json(prompts);
  } catch (error: any) {
    console.error('Get system prompts error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/admin/prompts - Create new system prompt
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    const body = await request.json();
    
    const validatedData = insertSystemPromptSchema.parse(body);
    const prompt = await storage.createSystemPrompt(validatedData);
    
    return NextResponse.json(prompt);
  } catch (error: any) {
    console.error('Create system prompt error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
