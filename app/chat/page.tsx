"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChatInterface } from "@/components/chat-interface";
import { ConversationSidebar } from "@/components/conversation-sidebar";
import { useToast } from "@/hooks/use-toast";

export default function Chat() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

  // Check for subscription verification on page load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    
    if (sessionId) {
      // Verify subscription after successful checkout
      const verifySubscription = async () => {
        try {
          const response = await fetch("/api/verify-subscription", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId })
          });
          
          const data = await response.json();
          
          if (data.success) {
            toast({
              title: "Subscription Activated!",
              description: "Welcome to SuperMomAI! Your subscription is now active.",
            });
            
            // Clean up URL
            window.history.replaceState({}, document.title, window.location.pathname);
          } else {
            toast({
              title: "Subscription Verification Failed",
              description: data.message || "Please contact support if this continues.",
              variant: "destructive"
            });
          }
        } catch (error: any) {
          toast({
            title: "Verification Error",
            description: "Failed to verify subscription. Please contact support.",
            variant: "destructive"
          });
        }
      };
      
      verifySubscription();
    }
  }, [toast]);

  const handleConversationCreate = (conversation: any) => {
    setSelectedConversationId(conversation.id);
  };

  return (
    <div className="h-screen bg-white flex overflow-hidden">
      {/* Sidebar */}
      <ConversationSidebar
        selectedConversationId={selectedConversationId}
        onConversationSelect={setSelectedConversationId}
      />

      {/* Main Chat Area */}
      <div className="flex-1">
        <ChatInterface
          conversationId={selectedConversationId}
          onConversationCreate={handleConversationCreate}
        />
      </div>
    </div>
  );
}