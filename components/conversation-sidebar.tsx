"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, MessageCircle, Edit3, Check, X, CreditCard, Trash2, LogOut, Edit } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
}

interface ConversationSidebarProps {
  selectedConversationId: string | null;
  onConversationSelect: (conversationId: string | null) => void;
}

export function ConversationSidebar({ selectedConversationId, onConversationSelect }: ConversationSidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const { toast } = useToast();

  // Fetch conversations
  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/conversations");
      if (response.ok) {
        const data = await response.json();
        setConversations(data.conversations || []);
      }
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateConversationTitle = async (id: string, title: string) => {
    try {
      const response = await fetch(`/api/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title })
      });
      
      if (response.ok) {
        // Update local state
        setConversations(prev => 
          prev.map(conv => 
            conv.id === id ? { ...conv, title } : conv
          )
        );
        setEditingId(null);
        toast({
          title: "Conversation updated",
          description: "Title has been updated successfully."
        });
      }
    } catch (error) {
      console.error("Failed to update conversation:", error);
      toast({
        title: "Update failed",
        description: "Failed to update conversation title.",
        variant: "destructive"
      });
    }
  };

  const deleteAllConversations = async () => {
    setIsDeletingAll(true);
    try {
      const response = await fetch("/api/conversations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      
      if (response.ok) {
        setConversations([]);
        onConversationSelect(null);
        toast({
          title: "All conversations deleted",
          description: "Your conversation history has been cleared."
        });
      }
    } catch (error) {
      console.error("Failed to delete conversations:", error);
      toast({
        title: "Delete failed",
        description: "Failed to delete conversations.",
        variant: "destructive"
      });
    } finally {
      setIsDeletingAll(false);
      setShowDeleteModal(false);
    }
  };

  const handleNewChat = () => {
    onConversationSelect(null);
  };

  const startEdit = (conversation: Conversation) => {
    setEditingId(conversation.id);
    setEditingTitle(conversation.title);
  };

  const saveEdit = () => {
    if (editingId && editingTitle.trim()) {
      updateConversationTitle(editingId, editingTitle.trim());
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
      
      if (diffInHours < 1) return "Just now";
      if (diffInHours < 24) return `${diffInHours}h ago`;
      if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
      return date.toLocaleDateString();
    } catch {
      return "Unknown";
    }
  };

  const handleOpenBilling = async () => {
    try {
      const response = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      
      const data = await response.json();
      
      if (data.url) {
        window.open(data.url, '_blank');
      } else {
        toast({
          title: "Billing Portal Error",
          description: data.message || "Failed to open billing portal",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Billing Portal Error",
        description: "Failed to open billing portal. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout failed:", error);
      window.location.href = "/login";
    }
  };

  return (
    <div className="w-80 bg-gray-50 h-full flex flex-col">
      <div className="p-4">
        <Button 
          onClick={handleNewChat}
          variant="ghost"
          className="w-full text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-md h-10 px-3 flex items-center"
        >
          <Image 
            src="/assets/SupermomAI Logo_1754221894346.png"
            alt="SuperMomAI" 
            width={20}
            height={20}
            className="h-5 w-5"
          />
          <div className="flex-1 flex justify-end items-center gap-2">
            <span className="font-medium">New Chat</span>
            <Edit className="h-4 w-4" />
          </div>
        </Button>
      </div>

      <div className="flex-1 px-4 pb-4 overflow-y-auto">        
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded animate-pulse" />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No conversations yet</p>
            <p className="text-xs">Start a new chat to begin</p>
          </div>
        ) : (
          <div className="space-y-1">
            {conversations.map((conversation: Conversation) => (
              <div
                key={conversation.id}
                className={`group p-3 cursor-pointer transition-all duration-200 rounded hover:bg-white/60 ${
                  selectedConversationId === conversation.id 
                    ? "bg-white shadow-sm" 
                    : ""
                }`}
                onClick={() => editingId !== conversation.id && onConversationSelect(conversation.id)}
              >
                <div className="flex items-start justify-between">
                  {editingId === conversation.id ? (
                    <div className="flex items-center gap-1 flex-1">
                      <Input
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit();
                          if (e.key === 'Escape') cancelEdit();
                        }}
                        className="text-sm h-7 px-2 border-0 bg-gray-100 focus:bg-white"
                        autoFocus
                      />
                      <Button size="sm" variant="ghost" onClick={saveEdit} className="h-7 w-7 p-0">
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={cancelEdit} className="h-7 w-7 p-0">
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900 line-clamp-2 leading-5">
                          {conversation.title}
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          {formatDate(conversation.updatedAt)}
                        </div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(conversation);
                        }}
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity ml-2 flex-shrink-0"
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Menu */}
      <div className="border-t border-gray-200 p-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full justify-start text-gray-600 hover:text-gray-900"
            >
              <Image 
                src="/assets/SupermomAI Logo Mask 1_1754227729340.png"
                alt="Profile" 
                width={16}
                height={16}
                className="mr-2 h-4 w-4"
              />
              Profile
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuItem onClick={handleOpenBilling}>
              <CreditCard className="mr-2 h-4 w-4" />
              Billing
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => setShowDeleteModal(true)}
              disabled={isDeletingAll}
              className="text-red-600"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {isDeletingAll ? 'Deleting...' : 'Delete All Conversations'}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-playfair text-supermom-primary">Delete All Conversations</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete all conversations? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowDeleteModal(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={deleteAllConversations}
              disabled={isDeletingAll}
            >
              {isDeletingAll ? 'Deleting...' : 'Delete All'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
