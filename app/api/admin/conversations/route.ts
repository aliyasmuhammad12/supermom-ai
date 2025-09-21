import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { storage } from '@/lib/storage';

// GET /api/admin/conversations - Get all conversations (admin only)
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    
    // Get all users first to get their conversations
    const users = await storage.getAllUsers();
    const allConversations = [];
    
    for (const user of users) {
      const conversations = await storage.getConversationsByUserId(user.id);
      allConversations.push(...conversations.map(conv => ({
        ...conv,
        userEmail: user.email,
        userName: user.name
      })));
    }
    
    // Sort by creation date (newest first)
    allConversations.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    return NextResponse.json(allConversations);
  } catch (error: any) {
    console.error('Get admin conversations error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
