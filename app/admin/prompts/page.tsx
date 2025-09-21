"use client"

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Settings, Plus, Edit, Star, Check, Calendar } from "lucide-react";
import { format } from "date-fns";

interface SystemPrompt {
  id: string;
  name: string;
  description: string;
  prompt: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function AdminPrompts() {
  const [prompts, setPrompts] = useState<SystemPrompt[]>([]);
  const [activePrompt, setActivePrompt] = useState<SystemPrompt | null>(null);
  const [isPromptModalOpen, setIsPromptModalOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<SystemPrompt | null>(null);
  const [promptForm, setPromptForm] = useState({ name: "", description: "", prompt: "" });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [promptsRes, activePromptRes] = await Promise.all([
          fetch("/api/admin/prompts"),
          fetch("/api/admin/prompts/active")
        ]);

        if (promptsRes.ok) setPrompts(await promptsRes.json());
        if (activePromptRes.ok) setActivePrompt(await activePromptRes.json());
      } catch (error) {
        console.error("Failed to fetch prompts:", error);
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

  const stats = {
    total: prompts.length,
    active: prompts.filter(p => p.isActive).length,
    inactive: prompts.filter(p => !p.isActive).length
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Prompts</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Prompts</CardTitle>
            <Check className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.active}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inactive Prompts</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.inactive}</div>
          </CardContent>
        </Card>
      </div>

      {/* Active Prompt Display */}
      {activePrompt && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              Currently Active Prompt
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <h3 className="font-semibold">{activePrompt.name}</h3>
              <p className="text-sm text-gray-600">{activePrompt.description}</p>
              <div className="bg-gray-50 p-3 rounded text-sm font-mono">
                {activePrompt.prompt}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Prompts Management */}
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
    </div>
  );
}
