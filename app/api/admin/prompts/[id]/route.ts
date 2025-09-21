import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { storage } from '@/lib/storage';

// PATCH /api/admin/prompts/[id] - Update system prompt
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAdmin(request);
    const promptId = params.id;
    const body = await request.json();
    
    const prompt = await storage.updateSystemPrompt(promptId, body);
    
    return NextResponse.json(prompt);
  } catch (error: any) {
    console.error('Update system prompt error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
