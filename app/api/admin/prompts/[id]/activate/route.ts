import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { storage } from '@/lib/storage';

// POST /api/admin/prompts/[id]/activate - Activate system prompt
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAdmin(request);
    const promptId = params.id;
    
    const prompt = await storage.setActiveSystemPrompt(promptId);
    
    return NextResponse.json(prompt);
  } catch (error: any) {
    console.error('Activate system prompt error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
