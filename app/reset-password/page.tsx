"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/logo";
import { Lock, CheckCircle, AlertCircle, Eye, EyeOff } from "lucide-react";
import { createClient } from '@supabase/supabase-js';

const resetPasswordSchema = z.object({
  password: z.string()
    .min(6, "Password must be at least 6 characters")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://hhdwnjezntztueiuznwn.supabase.co";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhoZHduamV6bnR6dHVlaXV6bnduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjQ0ODYsImV4cCI6MjA2OTgwMDQ4Nn0.BNLNGtz-oPEXngCfyXtu8fF0dXyH6upmO3DmcBfqvrw";
const supabase = createClient(supabaseUrl, supabaseKey);

export default function ResetPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);
  const [tokenValid, setTokenValid] = useState<boolean | undefined>(undefined);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  // Handle Supabase recovery tokens from hash fragments
  useEffect(() => {
    const handleAuthStateChange = async () => {
      try {
        // Check for URL hash fragments (Supabase recovery tokens)
        const hash = window.location.hash?.startsWith("#") ? window.location.hash.substring(1) : "";
        
        if (hash) {
          console.log("Processing hash fragments:", hash);
          
          // Parse hash fragments
          const params = new URLSearchParams(hash);
          const accessToken = params.get("access_token");
          const refreshToken = params.get("refresh_token");
          const type = params.get("type");
          
          if (type === "recovery" && accessToken && refreshToken) {
            console.log("Found recovery tokens, setting session...");
            
            // Set the session with the recovery tokens
            const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken
            });
            
            if (sessionError) {
              console.error("Session error:", sessionError);
              setTokenValid(false);
              toast({
                title: "Invalid Reset Link",
                description: "This password reset link is invalid or has expired.",
                variant: "destructive",
              });
            } else if (sessionData.session) {
              console.log("Session set successfully for user:", sessionData.user?.email);
              setTokenValid(true);
            } else {
              setTokenValid(false);
            }
          } else {
            console.log("No valid recovery tokens found in hash");
            setTokenValid(false);
          }
        } else {
          // Check if we have an existing session
          const { data: sessionData } = await supabase.auth.getSession();
          if (sessionData.session) {
            console.log("Found existing session for user:", sessionData.user?.email);
            setTokenValid(true);
          } else {
            console.log("No session found");
            setTokenValid(false);
          }
        }
      } catch (error: any) {
        console.error("Auth state change error:", error);
        setTokenValid(false);
        toast({
          title: "Invalid or expired link",
          description: error?.message || "Please request a new password reset email.",
          variant: "destructive",
        });
      }
    };

    handleAuthStateChange();
  }, [toast]);

  // Handle password reset with Supabase session
  const onSubmit = async (data: ResetPasswordForm) => {
    setIsLoading(true);
    try {
      console.log("Starting password reset process...");
      
      // First, check if we have a valid session
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      console.log("Session data:", sessionData);
      console.log("Session error:", sessionError);
      
      if (sessionError) {
        console.error("Session error:", sessionError);
        throw new Error(`Session error: ${sessionError.message}`);
      }
      
      if (!sessionData?.session) {
        console.error("No valid session found");
        throw new Error("No valid session found. Please request a new password reset email.");
      }
      
      // Verify the user is authenticated
      const { data: userData, error: userError } = await supabase.auth.getUser();
      console.log("User data:", userData);
      console.log("User error:", userError);
      
      if (userError) {
        console.error("User error:", userError);
        throw new Error(`User authentication error: ${userError.message}`);
      }
      
      if (!userData?.user) {
        console.error("No user found in session");
        throw new Error("No user found in session. Please request a new password reset email.");
      }
      
      console.log("Attempting to update password for user:", userData.user.email);
      
      // Update the password
      const { error: updateError } = await supabase.auth.updateUser({ 
        password: data.password 
      });
      
      if (updateError) {
        console.error("Password update error:", updateError);
        throw new Error(`Password update failed: ${updateError.message}`);
      }
      
      console.log("Password updated successfully");
      
      // Sign out the user to force re-authentication with new password
      await supabase.auth.signOut();
      
      setResetComplete(true);
      toast({
        title: "Password Reset Successfully",
        description: "You can now log in with your new password.",
      });
    } catch (error: any) {
      console.error("Password reset error:", error);
      toast({
        title: "Reset Failed",
        description: error?.message || "Unable to reset password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Token validation loading state
  if (tokenValid === undefined) {
    return (
      <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-supermom-primary mx-auto mb-4"></div>
              <p className="text-gray-600">Validating reset link...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Invalid token state
  if (tokenValid === false) {
    return (
      <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Logo className="w-12 h-12 text-supermom-primary" />
            </div>
            <CardTitle className="font-playfair text-2xl font-bold text-supermom-primary">
              Invalid Reset Link
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This password reset link is invalid or has expired. Please request a new one.
              </AlertDescription>
            </Alert>
            
            <div className="mt-6 space-y-4">
              <Button 
                onClick={() => router.push("/forgot-password")}
                className="!w-full !bg-supermom-primary hover:!bg-supermom-primary-light"
              >
                Request New Reset Link
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => router.push("/login")}
                className="!w-full"
              >
                Back to Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Success state
  if (resetComplete) {
    return (
      <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="w-16 h-16 text-green-500" />
            </div>
            <CardTitle className="font-playfair text-2xl font-bold text-supermom-primary">
              Password Reset Complete
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Your password has been successfully updated. You can now log in with your new password.
              </AlertDescription>
            </Alert>
            
            <Button 
              onClick={() => router.push("/login")}
              className="!w-full !mt-6 !bg-supermom-primary hover:!bg-supermom-primary-light"
            >
              Continue to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main reset form
  return (
    <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo className="w-12 h-12 text-supermom-primary" />
          </div>
          <CardTitle className="font-playfair text-2xl font-bold text-supermom-primary">
            Reset Your Password
          </CardTitle>
          <p className="text-gray-600">Enter your new password below</p>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>New Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter new password" 
                          {...field} 
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm New Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Confirm new password" 
                          {...field} 
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Alert>
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  Password must be at least 6 characters and contain uppercase, lowercase, and number.
                </AlertDescription>
              </Alert>

              <Button 
                type="submit" 
                className="!w-full !bg-supermom-primary hover:!bg-supermom-primary-light"
                disabled={isLoading}
              >
                {isLoading ? "Updating Password..." : "Update Password"}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center">
            <Button 
              variant="ghost" 
              onClick={() => router.push("/login")}
              className="text-supermom-primary hover:text-supermom-primary-light"
            >
              Back to Login
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
