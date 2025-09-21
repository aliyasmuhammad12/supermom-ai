"use client"

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/logo";
import { Send } from "lucide-react";

export default function Demo() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "1",
      role: "assistant" as const,
      content: "Hi! I'm SuperMomAI in demo mode. I'm here to show you how I can help with parenting advice, life organization, and emotional support. Try asking me something!",
      createdAt: new Date()
    }
  ]);

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      role: "user" as const,
      content: message,
      createdAt: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setMessage("");

    // Simulate AI response
    setTimeout(() => {
      const responses = [
        "That's a great question! As SuperMomAI, I'm designed to provide gentle, evidence-based parenting advice. Could you tell me more about your specific situation?",
        "I understand that parenting can be challenging. Remember, you're doing an amazing job! Here are some gentle strategies you might consider...",
        "That sounds like a common parenting challenge. Let me share some Montessori-inspired approaches that might help...",
        "You're not alone in feeling this way. Many moms experience similar situations. Here's what I'd suggest..."
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      const aiResponse = {
        id: (Date.now() + 1).toString(),
        role: "assistant" as const,
        content: randomResponse,
        createdAt: new Date()
      };
      setMessages(prev => [...prev, aiResponse]);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link href="/home" className="flex items-center">
              <Logo className="w-8 h-8 mr-2" />
              <span className="text-xl font-semibold">SuperMomAI Demo</span>
            </Link>
            <div className="flex gap-4">
              <Link href="/signup">
                <Button>Sign Up for Full Access</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Demo Notice */}
        <Card className="mb-8 bg-supermom-primary/5 border-supermom-primary/20">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-supermom-primary mb-2">Demo Mode</h2>
            <p className="text-supermom-primary/80">
              This is a limited demo of SuperMomAI. In the full version, you'll get personalized responses, 
              conversation history, and access to all features. <Link href="/signup" className="underline font-semibold">Sign up for the full experience!</Link>
            </p>
          </CardContent>
        </Card>

        {/* Chat Interface */}
        <Card className="h-96 flex flex-col">
          <CardContent className="flex-1 flex flex-col p-6">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-3xl p-4 rounded-lg ${
                      msg.role === "user"
                        ? "bg-supermom-primary text-white"
                        : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <p className="text-xs opacity-70 mt-2">
                      {msg.createdAt.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input */}
            <div className="flex gap-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Try asking: 'How do I handle bedtime resistance?' or 'Help me plan meals for the week'"
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                className="flex-1"
              />
              <Button onClick={handleSendMessage} disabled={!message.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <div className="mt-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Ready for the full SuperMomAI experience?
          </h3>
          <p className="text-gray-600 mb-6">
            Get personalized responses, save conversations, and access all features with a 3-day free trial.
          </p>
          <div className="space-x-4">
            <Link href="/signup">
              <Button size="lg">Start Free Trial</Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" size="lg">View Pricing</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
