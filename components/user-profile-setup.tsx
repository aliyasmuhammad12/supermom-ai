"use client"

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const childSchema = z.object({
  name: z.string().min(1, "Name is required"),
  age: z.number().min(0).max(25),
  notes: z.string().optional()
});

const profileSchema = z.object({
  children: z.array(childSchema).optional(),
  communicationStyle: z.string().optional(),
  parentingPhilosophy: z.string().optional(),
  familyContext: z.object({
    household_size: z.number().optional(),
    work_situation: z.string().optional(),
    partner_support: z.boolean().optional(),
    location: z.string().optional()
  }).optional(),
  dietaryRestrictions: z.array(z.string()).optional(),
  interests: z.array(z.string()).optional(),
  recurringChallenges: z.array(z.string()).optional(),
  goals: z.array(z.string()).optional(),
  timezone: z.string().optional(),
  notes: z.string().optional()
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface UserProfileSetupProps {
  onComplete?: () => void;
  isModal?: boolean;
}

export function UserProfileSetup({ onComplete, isModal = false }: UserProfileSetupProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [newChild, setNewChild] = useState({ name: "", age: 0, notes: "" });
  const [newInterest, setNewInterest] = useState("");
  const [newChallenge, setNewChallenge] = useState("");
  const [newGoal, setNewGoal] = useState("");
  const [newDietaryRestriction, setNewDietaryRestriction] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [existingProfile, setExistingProfile] = useState<any>(null);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      children: [],
      communicationStyle: "",
      parentingPhilosophy: "",
      familyContext: {
        household_size: undefined,
        work_situation: "",
        partner_support: undefined,
        location: ""
      },
      dietaryRestrictions: [],
      interests: [],
      recurringChallenges: [],
      goals: [],
      timezone: "",
      notes: ""
    }
  });

  // Fetch existing profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch("/api/user/profile");
        if (response.ok) {
          const profile = await response.json();
          setExistingProfile(profile);
          form.reset(profile);
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error);
      }
    };
    fetchProfile();
  }, [form]);

  const addChild = () => {
    if (newChild.name && newChild.age >= 0) {
      const currentChildren = form.getValues("children") || [];
      form.setValue("children", [...currentChildren, newChild]);
      setNewChild({ name: "", age: 0, notes: "" });
    }
  };

  const removeChild = (index: number) => {
    const currentChildren = form.getValues("children") || [];
    form.setValue("children", currentChildren.filter((_, i) => i !== index));
  };

  const addArrayItem = (field: "interests" | "recurringChallenges" | "goals" | "dietaryRestrictions", value: string) => {
    if (value.trim()) {
      const currentArray = form.getValues(field) || [];
      form.setValue(field, [...currentArray, value.trim()]);
      
      // Reset the appropriate input
      if (field === "interests") setNewInterest("");
      if (field === "recurringChallenges") setNewChallenge("");
      if (field === "goals") setNewGoal("");
      if (field === "dietaryRestrictions") setNewDietaryRestriction("");
    }
  };

  const removeArrayItem = (field: "interests" | "recurringChallenges" | "goals" | "dietaryRestrictions", index: number) => {
    const currentArray = form.getValues(field) || [];
    form.setValue(field, currentArray.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        toast({
          title: "Profile Updated",
          description: "Your profile has been saved successfully!"
        });
        if (onComplete) onComplete();
      } else {
        const error = await response.json();
        throw new Error(error.message || "Failed to save profile");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save profile",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    {
      title: "Family Information",
      description: "Tell us about your family",
      content: (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Your Children</h3>
            <div className="space-y-3">
              {(form.watch("children") || []).map((child, index) => (
                <div key={index} className="flex items-center gap-3 p-3 border rounded">
                  <div className="flex-1">
                    <span className="font-medium">{child.name}</span> ({child.age} years old)
                    {child.notes && <p className="text-sm text-gray-600">{child.notes}</p>}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeChild(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              
              <div className="flex gap-2">
                <Input
                  placeholder="Child's name"
                  value={newChild.name}
                  onChange={(e) => setNewChild({ ...newChild, name: e.target.value })}
                />
                <Input
                  type="number"
                  placeholder="Age"
                  min="0"
                  max="25"
                  value={newChild.age}
                  onChange={(e) => setNewChild({ ...newChild, age: parseInt(e.target.value) || 0 })}
                />
                <Input
                  placeholder="Notes (optional)"
                  value={newChild.notes}
                  onChange={(e) => setNewChild({ ...newChild, notes: e.target.value })}
                />
                <Button type="button" onClick={addChild}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <FormField
            control={form.control}
            name="familyContext.household_size"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Household Size</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Total people in household"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="familyContext.work_situation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Work Situation</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your work situation" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="stay_at_home">Stay at home parent</SelectItem>
                    <SelectItem value="work_from_home">Work from home</SelectItem>
                    <SelectItem value="office_job">Office job</SelectItem>
                    <SelectItem value="part_time">Part-time work</SelectItem>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="familyContext.partner_support"
            render={({ field }) => (
              <FormItem className="flex items-center space-x-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel>I have a supportive partner who helps with parenting</FormLabel>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      )
    },
    {
      title: "Preferences & Style",
      description: "How would you like me to communicate with you?",
      content: (
        <div className="space-y-6">
          <FormField
            control={form.control}
            name="communicationStyle"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Communication Style</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="How would you like me to communicate?" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="warm_supportive">Warm and supportive</SelectItem>
                    <SelectItem value="direct_practical">Direct and practical</SelectItem>
                    <SelectItem value="detailed_explanations">Detailed explanations</SelectItem>
                    <SelectItem value="encouraging_motivational">Encouraging and motivational</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="parentingPhilosophy"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Parenting Philosophy</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="What's your parenting approach?" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="gentle_parenting">Gentle parenting</SelectItem>
                    <SelectItem value="structured">Structured approach</SelectItem>
                    <SelectItem value="flexible">Flexible and adaptive</SelectItem>
                    <SelectItem value="attachment_based">Attachment-based</SelectItem>
                    <SelectItem value="balanced">Balanced approach</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div>
            <FormLabel>Dietary Restrictions/Preferences</FormLabel>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {(form.watch("dietaryRestrictions") || []).map((restriction, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {restriction}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeArrayItem("dietaryRestrictions", index)}
                    />
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add dietary restriction"
                  value={newDietaryRestriction}
                  onChange={(e) => setNewDietaryRestriction(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addArrayItem("dietaryRestrictions", newDietaryRestriction);
                    }
                  }}
                />
                <Button 
                  type="button" 
                  onClick={() => addArrayItem("dietaryRestrictions", newDietaryRestriction)}
                >
                  Add
                </Button>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Goals & Challenges",
      description: "What would you like help with?",
      content: (
        <div className="space-y-6">
          <div>
            <FormLabel>Areas of Interest</FormLabel>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {(form.watch("interests") || []).map((interest, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {interest}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeArrayItem("interests", index)}
                    />
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add interest (meal planning, activities, etc.)"
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addArrayItem("interests", newInterest);
                    }
                  }}
                />
                <Button type="button" onClick={() => addArrayItem("interests", newInterest)}>
                  Add
                </Button>
              </div>
            </div>
          </div>

          <div>
            <FormLabel>Current Challenges</FormLabel>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {(form.watch("recurringChallenges") || []).map((challenge, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {challenge}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeArrayItem("recurringChallenges", index)}
                    />
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add challenge (bedtime routines, picky eating, etc.)"
                  value={newChallenge}
                  onChange={(e) => setNewChallenge(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addArrayItem("recurringChallenges", newChallenge);
                    }
                  }}
                />
                <Button type="button" onClick={() => addArrayItem("recurringChallenges", newChallenge)}>
                  Add
                </Button>
              </div>
            </div>
          </div>

          <div>
            <FormLabel>Goals</FormLabel>
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {(form.watch("goals") || []).map((goal, index) => (
                  <Badge key={index} variant="secondary" className="flex items-center gap-1">
                    {goal}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeArrayItem("goals", index)}
                    />
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add goal (better sleep, more family time, etc.)"
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addArrayItem("goals", newGoal);
                    }
                  }}
                />
                <Button type="button" onClick={() => addArrayItem("goals", newGoal)}>
                  Add
                </Button>
              </div>
            </div>
          </div>

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Additional Notes</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Anything else you'd like me to know about your family or situation?"
                    className="min-h-[100px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      )
    }
  ];

  const CardWrapper = ({ children }: { children: React.ReactNode }) => {
    if (isModal) {
      return <div className="max-w-2xl mx-auto">{children}</div>;
    }
    return (
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Complete Your Profile</CardTitle>
          <CardDescription>
            Help me provide more personalized support by sharing some information about your family.
          </CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    );
  };

  return (
    <CardWrapper>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">{steps[currentStep].title}</h3>
              <span className="text-sm text-gray-500">
                Step {currentStep + 1} of {steps.length}
              </span>
            </div>
            <p className="text-gray-600 mb-4">{steps[currentStep].description}</p>
            
            {/* Progress bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              />
            </div>
          </div>

          {steps[currentStep].content}

          <div className="flex justify-between pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              Previous
            </Button>
            
            {currentStep === steps.length - 1 ? (
              <Button 
                type="submit" 
                disabled={isLoading}
              >
                {isLoading ? "Saving..." : "Save Profile"}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
              >
                Next
              </Button>
            )}
          </div>
        </form>
      </Form>
    </CardWrapper>
  );
}
