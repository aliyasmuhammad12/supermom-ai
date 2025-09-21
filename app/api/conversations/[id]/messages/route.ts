import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import { requireAuth } from '@/lib/auth';
import { insertMessageSchema } from '@/lib/schema';
import Anthropic from '@anthropic-ai/sdk';

// GET /api/conversations/[id]/messages - Get all messages for a conversation
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const conversationId = params.id;
    const user = await requireAuth(request);
    
    // Verify user has access to this conversation
    const conversation = await storage.getConversation(conversationId);
    if (!conversation || conversation.userId !== user.id) {
      return NextResponse.json(
        { message: "Conversation not found" },
        { status: 404 }
      );
    }
    
    const messages = await storage.getMessagesByConversationId(conversationId);
    
    return NextResponse.json(messages);
  } catch (error: any) {
    console.error('Get messages error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/conversations/[id]/messages - Create new message and get AI response
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const conversationId = params.id;
    const body = await request.json();
    const user = await requireAuth(request);
    
    // Verify user has access to this conversation
    const conversation = await storage.getConversation(conversationId);
    if (!conversation || conversation.userId !== user.id) {
      return NextResponse.json(
        { message: "Conversation not found" },
        { status: 404 }
      );
    }
    
    // Validate the message data
    const validatedData = insertMessageSchema.parse({
      ...body,
      conversationId: conversationId
    });
    
    // Save user message
    const userMessage = await storage.createMessage(validatedData);
    
    // Get system prompt
    const systemPrompt = await storage.getActiveSystemPrompt();
    
    // Get conversation history for context
    const messages = await storage.getMessagesByConversationId(conversationId);
    
    // Prepare messages for Anthropic API
    const anthropicMessages = messages.map(msg => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content
    }));
    
    // Initialize Anthropic client
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || 'sk-ant-api03-your-key-here',
    });
    
    // Get AI response
    const response = await anthropic.messages.create({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1024,
      system: systemPrompt?.prompt || "You are SuperMomAI, a supportive AI assistant for mothers. Provide gentle, evidence-based parenting advice and emotional support.",
      messages: anthropicMessages
    });
    
    const aiContent = response.content[0].type === 'text' ? response.content[0].text : '';
    
    // Save AI response
    const aiMessage = await storage.createMessage({
      conversationId: conversationId,
      role: 'assistant',
      content: aiContent
    });
    
    return NextResponse.json({
      userMessage,
      aiMessage
    });
  } catch (error: any) {
    console.error('Create message error:', error);
    return NextResponse.json(
      { message: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
