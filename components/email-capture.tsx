"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

const passwordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(2, "Name must be at least 2 characters").optional(),
});

interface EmailCaptureProps {
  buttonText?: string;
  className?: string;
}

export function EmailCapture({ buttonText = "Try it for free", className = "" }: EmailCaptureProps) {
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [capturedEmail, setCapturedEmail] = useState("");
  const { toast } = useToast();

  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: "",
      name: "",
    },
  });

  const handleEmailSubmit = (values: z.infer<typeof emailSchema>) => {
    setCapturedEmail(values.email);
    setShowPasswordModal(true);
  };

  const handlePasswordSubmit = async (values: z.infer<typeof passwordSchema>) => {
    try {
      // TODO: Implement actual signup logic
      console.log("Signup data:", {
        email: capturedEmail,
        password: values.password,
        name: values.name || "",
      });
      
      toast({
        title: "Welcome to SuperMomAI!",
        description: "Your account has been created successfully.",
      });
      
      setShowPasswordModal(false);
    } catch (error: any) {
      console.error("Signup error:", error);
      toast({
        title: "Signup Failed",
        description: error.message || "Failed to create account. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <div className={`flex flex-col sm:flex-row gap-4 justify-center items-center ${className}`}>
        <Form {...emailForm}>
          <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="flex gap-3 w-full max-w-md">
            <FormField
              control={emailForm.control}
              name="email"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      className="px-4 py-3 text-base rounded border-gray-200 focus:border-supermom-primary focus:ring-supermom-primary"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="bg-supermom-primary hover:bg-supermom-primary-light text-white px-6 py-3 rounded font-semibold transition-colors duration-300 whitespace-nowrap"
            >
              {buttonText}
            </Button>
          </form>
        </Form>
      </div>

      <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-900">
              Almost there! Create your password
            </DialogTitle>
          </DialogHeader>

          <Form {...passwordForm}>
            <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4">
              <div className="text-sm text-gray-600 mb-4">
                Creating account for: <strong>{capturedEmail}</strong>
              </div>

              <FormField
                control={passwordForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name (optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Your name"
                        className="rounded border-gray-200 focus:border-supermom-primary focus:ring-supermom-primary"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={passwordForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Create a secure password"
                        className="rounded border-gray-200 focus:border-supermom-primary focus:ring-supermom-primary"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full bg-supermom-primary hover:bg-supermom-primary-light text-white py-3 rounded font-semibold"
                disabled={passwordForm.formState.isSubmitting}
              >
                {passwordForm.formState.isSubmitting ? "Creating account..." : "Create Account & Start Trial"}
              </Button>
            </form>
          </Form>

          <p className="text-xs text-gray-500 text-center mt-4">
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
