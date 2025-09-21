"use client"

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Send, Loader2 } from "lucide-react";
import Image from "next/image";

interface ChatInterfaceProps {
  conversationId: string | null;
  onConversationCreate: (conversation: any) => void;
}

interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  anonymizedContent?: string;
  deletedAt?: Date | null;
  createdAt: Date;
}

const SUGGESTED_PROMPTS = [
  {
    title: "Bedtime Routine Help",
    prompt: "My 3-year-old is resisting bedtime. What gentle strategies can I try?"
  },
  {
    title: "Meal Planning",
    prompt: "Help me plan quick, healthy meals for busy weeknights"
  },
  {
    title: "Self-Care Ideas",
    prompt: "I need 10-minute self-care activities I can do at home"
  },
  {
    title: "Sibling Conflicts",
    prompt: "How do I handle fights between my kids fairly?"
  }
];

export function ChatInterface({ conversationId, onConversationCreate }: ChatInterfaceProps) {
  const [message, setMessage] = useState("");
  const [showSuggested, setShowSuggested] = useState(!conversationId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    setShowSuggested(!conversationId);
  }, [conversationId]);

  // Fetch messages when conversationId changes
  useEffect(() => {
    if (conversationId) {
      fetchMessages();
    } else {
      setMessages([]);
    }
  }, [conversationId]);

  const fetchMessages = async () => {
    if (!conversationId) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages`);
      if (response.ok) {
        const data = await response.json();
        setMessages(data.messages || []);
      }
    } catch (error) {
      console.error("Failed to fetch messages:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const createConversation = async (title: string) => {
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
      });
      
      if (response.ok) {
        const conversation = await response.json();
        onConversationCreate(conversation);
        return conversation;
      }
      throw new Error("Failed to create conversation");
    } catch (error) {
      console.error("Failed to create conversation:", error);
      throw error;
    }
  };

  const sendMessage = async (conversationId: string, content: string) => {
    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "user",
          content
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        return data;
      }
      throw new Error("Failed to send message");
    } catch (error) {
      console.error("Failed to send message:", error);
      throw error;
    }
  };

  const handleSend = async () => {
    if (!message.trim()) return;

    const messageContent = message;
    setMessage("");
    setShowSuggested(false);
    setIsSending(true);

    try {
      let currentConversationId = conversationId;

      if (!currentConversationId) {
        // Create new conversation
        const title = messageContent.length > 50 
          ? messageContent.substring(0, 47) + "..." 
          : messageContent;
        
        const conversation = await createConversation(title);
        currentConversationId = conversation.id;
      }

      // Add user message immediately
      const userMessage: Message = {
        id: `temp-${Date.now()}`,
        conversationId: currentConversationId,
        role: "user",
        content: messageContent,
        createdAt: new Date()
      };

      setMessages(prev => [...prev, userMessage]);

      // Send message and get AI response
      const result = await sendMessage(currentConversationId, messageContent);
      
      // Update messages with server response
      setMessages(prev => {
        const filtered = prev.filter(msg => msg.id !== userMessage.id);
        return [
          ...filtered,
          result.userMessage,
          ...(result.aiMessage ? [result.aiMessage] : [])
        ];
      });

    } catch (error) {
      console.error("Failed to send message:", error);
      setMessage(messageContent); // Restore message on error
      alert(`Failed to send message: ${error}`);
    } finally {
      setIsSending(false);
    }
  };

  const handleSuggestedPrompt = (prompt: string) => {
    setMessage(prompt);
    setShowSuggested(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 p-6 overflow-y-auto">
        {!conversationId && showSuggested ? (
          <div className="space-y-6">
            {/* Welcome Message */}
            <div className="text-center py-8">
              <Image 
                src="/assets/SupermomAI Logo_1754221894346.png"
                alt="SuperMomAI" 
                width={64}
                height={64}
                className="w-16 h-16 mx-auto mb-4"
              />
              <h2 className="font-playfair text-2xl font-semibold text-gray-900 mb-2">What are we tackling today?</h2>
              <p className="text-gray-600">I'm here to support you with life organization, a pep talk, parenting and everything in between.</p>
            </div>

            {/* Suggested Prompts */}
            <div className="grid md:grid-cols-2 gap-4">
              {SUGGESTED_PROMPTS.map((item, index) => (
                <Card 
                  key={index}
                  className="cursor-pointer hover:border-supermom-primary hover:shadow-md transition-all"
                  onClick={() => handleSuggestedPrompt(item.prompt)}
                >
                  <CardContent className="p-4">
                    <div className="font-semibold text-supermom-primary mb-2">{item.title}</div>
                    <div className="text-sm text-gray-600">{item.prompt}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {isLoading ? (
              <div className="flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : (
              messages.map((msg: Message) => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-start gap-3`}>
                  {msg.role === "assistant" && (
                    <Image 
                      src="/assets/SupermomAI Logo Cape_1754227684624.png"
                      alt="SuperMomAI" 
                      width={32}
                      height={32}
                      className="w-8 h-8 mt-1 flex-shrink-0"
                    />
                  )}
                  <div className={`max-w-xs md:max-w-lg ${msg.role === "user" ? "order-2" : ""}`}>
                    <div className="font-semibold text-gray-900 mb-1">
                      {msg.role === "user" ? "You" : "SuperMomAI"}
                    </div>
                    <div className="text-gray-800">
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm max-w-none prose-p:my-2 prose-headings:my-2">
                          <div dangerouslySetInnerHTML={{ __html: msg.content.replace(/\n/g, '<br>') }} />
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      )}
                    </div>
                  </div>
                  {msg.role === "user" && (
                    <Image 
                      src="/assets/SupermomAI Logo Mask 1_1754227729340.png"
                      alt="You" 
                      width={32}
                      height={32}
                      className="w-8 h-8 mt-1 flex-shrink-0 order-1"
                    />
                  )}
                </div>
              ))
            )}
            {isSending && (
              <div className="flex justify-start items-start gap-3">
                <Image 
                  src="/assets/SupermomAI Logo Cape_1754227684624.png"
                  alt="SuperMomAI" 
                  width={32}
                  height={32}
                  className="w-8 h-8 mt-1 flex-shrink-0"
                />
                <div className="max-w-xs md:max-w-lg">
                  <div className="font-semibold text-gray-900 mb-1">SuperMomAI</div>
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin text-supermom-primary" />
                    <span className="text-gray-600">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-6">
        <div className="flex space-x-3">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about parenting, life organization, or just need support..."
            className="flex-1"
            disabled={isSending}
          />
          <Button 
            onClick={handleSend}
            disabled={!message.trim() || isSending}
            className="bg-supermom-primary hover:bg-supermom-primary-light"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
