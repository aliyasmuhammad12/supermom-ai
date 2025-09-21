"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { 
  Users, 
  MessageSquare, 
  BarChart3, 
  Search,
  Calendar,
  TrendingUp,
  Shield,
  Loader2,
  Settings,
  Check,
  Star,
  Plus,
  Edit
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

interface AdminUser {
  id: string;
  email: string;
  name?: string;
  subscriptionStatus: string;
  isTrialActive: boolean;
  trialEndsAt: string;
  createdAt: string;
  isAdmin: boolean;
}

interface AdminConversation {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

interface SystemPrompt {
  id: string;
  name: string;
  description: string;
  prompt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AdminDashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<SystemPrompt | null>(null);
  const [promptForm, setPromptForm] = useState({ name: "", description: "", prompt: "" });
  
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [conversations, setConversations] = useState<AdminConversation[]>([]);
  const [prompts, setPrompts] = useState<SystemPrompt[]>([]);
  const [activePrompt, setActivePrompt] = useState<SystemPrompt | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, conversationsRes, promptsRes, activePromptRes] = await Promise.all([
          fetch("/api/admin/users"),
          fetch("/api/admin/conversations"),
          fetch("/api/admin/prompts"),
          fetch("/api/admin/prompts/active")
        ]);

        if (usersRes.ok) setUsers(await usersRes.json());
        if (conversationsRes.ok) setConversations(await conversationsRes.json());
        if (promptsRes.ok) setPrompts(await promptsRes.json());
        if (activePromptRes.ok) setActivePrompt(await activePromptRes.json());
      } catch (error) {
        console.error("Failed to fetch admin data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCreatePrompt = async () => {
    try {
      const response = await fetch("/api/admin/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(promptForm)
      });

      if (response.ok) {
        setPromptForm({ name: "", description: "", prompt: "" });
        setIsPromptModalOpen(false);
        // Refresh prompts
        const promptsRes = await fetch("/api/admin/prompts");
        if (promptsRes.ok) setPrompts(await promptsRes.json());
      }
    } catch (error) {
      console.error("Failed to create prompt:", error);
    }
  };

  const handleUpdatePrompt = async () => {
    if (!editingPrompt) return;

    try {
      const response = await fetch(`/api/admin/prompts/${editingPrompt.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(promptForm)
      });

      if (response.ok) {
        setEditingPrompt(null);
        setPromptForm({ name: "", description: "", prompt: "" });
        setIsPromptModalOpen(false);
        // Refresh prompts
        const promptsRes = await fetch("/api/admin/prompts");
        if (promptsRes.ok) setPrompts(await promptsRes.json());
      }
    } catch (error) {
      console.error("Failed to update prompt:", error);
    }
  };

  const handleActivatePrompt = async (promptId: string) => {
    try {
      const response = await fetch(`/api/admin/prompts/${promptId}/activate`, {
        method: "POST"
      });

      if (response.ok) {
        // Refresh prompts and active prompt
        const [promptsRes, activePromptRes] = await Promise.all([
          fetch("/api/admin/prompts"),
          fetch("/api/admin/prompts/active")
        ]);
        if (promptsRes.ok) setPrompts(await promptsRes.json());
        if (activePromptRes.ok) setActivePrompt(await activePromptRes.json());
      }
    } catch (error) {
      console.error("Failed to activate prompt:", error);
    }
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredConversations = conversations.filter(conv =>
    conv.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
            <p className="text-xs text-muted-foreground">
              {users.filter(u => u.isTrialActive).length} on trial
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Conversations</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{conversations.length}</div>
            <p className="text-xs text-muted-foreground">
              {conversations.reduce((sum, conv) => sum + conv.messageCount, 0)} total messages
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {users.filter(u => u.subscriptionStatus === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {users.filter(u => u.subscriptionStatus === 'trial').length} on trial
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Prompts</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prompts.length}</div>
            <p className="text-xs text-muted-foreground">
              {activePrompt ? "1 active" : "None active"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search users, conversations, or prompts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="users" className="space-y-6">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="conversations">Conversations</TabsTrigger>
          <TabsTrigger value="prompts">System Prompts</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Trial</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Admin</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.email}</TableCell>
                      <TableCell>{user.name || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={user.subscriptionStatus === 'active' ? 'default' : 'secondary'}>
                          {user.subscriptionStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.isTrialActive ? (
                          <Badge variant="outline">
                            Trial ({formatDistanceToNow(new Date(user.trialEndsAt))} left)
                          </Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
                      <TableCell>{format(new Date(user.createdAt), 'MMM d, yyyy')}</TableCell>
                      <TableCell>
                        {user.isAdmin && <Shield className="h-4 w-4 text-blue-500" />}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conversations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Conversation Monitoring</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>User ID</TableHead>
                    <TableHead>Messages</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Last Updated</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredConversations.map((conversation) => (
                    <TableRow key={conversation.id}>
                      <TableCell className="font-medium">{conversation.title}</TableCell>
                      <TableCell className="font-mono text-sm">{conversation.userId}</TableCell>
                      <TableCell>{conversation.messageCount}</TableCell>
                      <TableCell>{format(new Date(conversation.createdAt), 'MMM d, yyyy')}</TableCell>
                      <TableCell>{formatDistanceToNow(new Date(conversation.updatedAt))} ago</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prompts" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>System Prompt Management</CardTitle>
              <Dialog open={isPromptModalOpen} onOpenChange={setIsPromptModalOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => {
                    setEditingPrompt(null);
                    setPromptForm({ name: "", description: "", prompt: "" });
                  }}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Prompt
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>
                      {editingPrompt ? "Edit System Prompt" : "Create System Prompt"}
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Name</label>
                      <Input
                        value={promptForm.name}
                        onChange={(e) => setPromptForm({ ...promptForm, name: e.target.value })}
                        placeholder="Prompt name"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Description</label>
                      <Input
                        value={promptForm.description}
                        onChange={(e) => setPromptForm({ ...promptForm, description: e.target.value })}
                        placeholder="Brief description"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">Prompt Content</label>
                      <Textarea
                        value={promptForm.prompt}
                        onChange={(e) => setPromptForm({ ...promptForm, prompt: e.target.value })}
                        placeholder="Enter the system prompt..."
                        className="min-h-[200px]"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsPromptModalOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={editingPrompt ? handleUpdatePrompt : handleCreatePrompt}>
                        {editingPrompt ? "Update" : "Create"}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {prompts.map((prompt) => (
                    <TableRow key={prompt.id}>
                      <TableCell className="font-medium">{prompt.name}</TableCell>
                      <TableCell>{prompt.description}</TableCell>
                      <TableCell>
                        {prompt.isActive ? (
                          <Badge variant="default" className="flex items-center gap-1">
                            <Check className="h-3 w-3" />
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Inactive</Badge>
                        )}
                      </TableCell>
                      <TableCell>{format(new Date(prompt.createdAt), 'MMM d, yyyy')}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditingPrompt(prompt);
                              setPromptForm({
                                name: prompt.name,
                                description: prompt.description,
                                prompt: prompt.prompt
                              });
                              setIsPromptModalOpen(true);
                            }}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          {!prompt.isActive && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleActivatePrompt(prompt.id)}
                            >
                              <Star className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
