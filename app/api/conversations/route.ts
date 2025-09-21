import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { requireAuth } from '@/lib/auth';
import { insertConversationSchema } from '@/lib/schema';

// GET /api/conversations - Get all conversations for user
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const userId = user.id;
    
    const conversations = await storage.getConversationsByUserId(userId);
    
    return NextResponse.json(conversations);
  } catch (error: any) {
    console.error('Get conversations error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/conversations - Create new conversation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const user = await requireAuth(request);
    const userId = user.id;
    
    // Validate the conversation data
    const validatedData = insertConversationSchema.parse({
      ...body,
      userId: userId
    });
    
    const conversation = await storage.createConversation(validatedData);
    
    return NextResponse.json(conversation);
  } catch (error: any) {
    console.error('Create conversation error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// DELETE /api/conversations - Delete all conversations for user
export async function DELETE(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const userId = user.id;
    
    await storage.deleteAllConversationsByUserId(userId);
    
    return NextResponse.json({ message: "All conversations deleted successfully" });
  } catch (error: any) {
    console.error('Delete conversations error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
