"use client"

import { useState } from "react";
import Link from "next/link";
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
import { AlertCircle, Eye, EyeOff, Mail } from "lucide-react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://hhdwnjezntztueiuznwn.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhoZHduamV6bnR6dHVlaXV6bnduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMjQ0ODYsImV4cCI6MjA2OTgwMDQ4Nn0.BNLNGtz-oPEXngCfyXtu8fF0dXyH6upmO3DmcBfqvrw"
);

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

const magicLinkSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().optional()
});

type LoginForm = z.infer<typeof loginSchema>;
type MagicLinkForm = z.infer<typeof magicLinkSchema>;

export default function Login() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [lastFailedAttempt, setLastFailedAttempt] = useState<Date | null>(null);
  const [showMagicLink, setShowMagicLink] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const { toast } = useToast();

  const form = useForm<LoginForm | MagicLinkForm>({
    resolver: zodResolver(showMagicLink ? magicLinkSchema : loginSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = async (data: LoginForm | MagicLinkForm) => {
    setIsLoading(true);
    try {
      if (showMagicLink) {
        // Magic link mode - call Supabase directly
        console.log("Sending magic link to:", data.email);
        
        const { error } = await supabase.auth.signInWithOtp({
          email: data.email,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`
          }
        });

        if (error) {
          console.error("Magic link error:", error);
          throw new Error(error.message || "Failed to send magic link");
        }

        setMagicLinkSent(true);
        toast({
          title: "Magic link sent!",
          description: "Check your email for a secure login link."
        });
      } else {
        // Password mode - Implement actual login logic
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (result.success) {
          // Reset login attempts on success
          setLoginAttempts(0);
          setLastFailedAttempt(null);
          
          // Check if user has 2FA enabled
          if (result.user && result.user.twoFactorEnabled) {
            // Store email for 2FA verification
            localStorage.setItem('pending2FAEmail', data.email);
            toast({
              title: "2FA Required",
              description: "Please enter your authentication code to continue."
            });
            router.push("/2fa-login");
          } else {
            toast({
              title: "Welcome back!",
              description: "You've been logged in successfully."
            });
            
            // Redirect based on user type
            if (result.user && result.user.isAdmin) {
              router.push("/admin");
            } else {
              router.push("/chat");
            }
          }
        } else {
          throw new Error(result.message || "Login failed");
        }
      }
    } catch (error: any) {
      if (!showMagicLink) {
        // Track failed attempts only for password login
        setLoginAttempts(prev => prev + 1);
        setLastFailedAttempt(new Date());
        
        // Enhanced error messaging
        let errorMessage = "Please check your credentials and try again.";
        let errorTitle = "Login failed";
        
        if (error.message?.includes("Invalid credentials")) {
          errorTitle = "Invalid email or password";
          errorMessage = "The email or password you entered is incorrect. Please try again.";
        } else if (error.message?.includes("User not found")) {
          errorTitle = "Account not found";
          errorMessage = "No account found with this email address.";
        }
        
        toast({
          title: errorTitle,
          description: errorMessage,
          variant: "destructive"
        });
      } else {
        // Magic link error
        toast({
          title: "Failed to send magic link",
          description: error.message || "Please try again.",
          variant: "destructive"
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isRateLimited = Boolean(loginAttempts >= 5 && lastFailedAttempt && 
    (new Date().getTime() - lastFailedAttempt.getTime()) < 5 * 60 * 1000); // 5 minutes

  return (
    <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-3 sm:p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center pb-2 sm:pb-6">
          <div className="flex justify-center mb-1 sm:mb-3">
            <Logo className="w-8 h-8 sm:w-12 sm:h-12 text-supermom-primary" />
          </div>
          <CardTitle className="font-playfair text-xs xs:text-sm sm:text-2xl font-bold text-supermom-primary mb-1 leading-none tracking-tight">
            Welcome Back
          </CardTitle>
          <p className="text-gray-600 text-xs sm:text-base">Sign in to SuperMomAI</p>
        </CardHeader>
        <CardContent className="px-4 sm:px-6 pt-2 sm:pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2 sm:space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input 
                        type="email" 
                        placeholder="your@email.com" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {!showMagicLink && (
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex justify-between items-center">
                        <FormLabel>Password</FormLabel>
                        <Link href="/forgot-password" className="text-sm text-supermom-primary hover:underline">
                          Forgot password?
                        </Link>
                      </div>
                      <FormControl>
                        <div className="relative">
                          <Input 
                            type={showPassword ? "text" : "password"} 
                            placeholder="Enter your password" 
                            {...field} 
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4 text-gray-400" />
                            ) : (
                              <Eye className="h-4 w-4 text-gray-400" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Magic link mode info */}
              {showMagicLink && !magicLinkSent && (
                <Alert>
                  <Mail className="h-4 w-4" />
                  <AlertDescription>
                    Enter your email address and we'll send you a secure login link. No password required!
                  </AlertDescription>
                </Alert>
              )}

              {/* Magic link sent confirmation */}
              {magicLinkSent && (
                <Alert>
                  <Mail className="h-4 w-4" />
                  <AlertDescription>
                    Magic link sent to your email! Check your inbox and click the link to sign in.
                  </AlertDescription>
                </Alert>
              )}

              {/* Rate limiting warning */}
              {loginAttempts >= 3 && !isRateLimited && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Multiple failed login attempts detected. {loginAttempts >= 5 ? "Account temporarily locked." : "Please double-check your credentials."}
                  </AlertDescription>
                </Alert>
              )}

              {isRateLimited && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Too many failed attempts. Please wait 5 minutes before trying again or use the "Forgot password" link.
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-3">
                <Button 
                  type="submit" 
                  className="!w-full !bg-supermom-primary hover:!bg-supermom-primary-light !h-11 sm:!h-10 !text-sm sm:!text-base"
                  disabled={isLoading || isRateLimited}
                >
                  {isLoading 
                    ? (showMagicLink ? "Sending..." : "Signing in...") 
                    : isRateLimited 
                      ? "Account Temporarily Locked" 
                      : showMagicLink 
                        ? "Send Magic Link" 
                        : "Sign In"
                  }
                </Button>
                
                {!magicLinkSent && (
                  <Button 
                    type="button"
                    variant="outline"
                    className="!w-full !h-11 sm:!h-10 !text-sm sm:!text-base"
                    disabled={isLoading || isRateLimited}
                    onClick={() => {
                      setShowMagicLink(!showMagicLink);
                    }}
                  >
                    {showMagicLink ? "Back to Password Login" : "Login with Magic Link"}
                  </Button>
                )}
                
                {magicLinkSent && (
                  <Button 
                    type="button"
                    variant="ghost"
                    className="!w-full !h-11 sm:!h-10 !text-sm sm:!text-base"
                    onClick={() => {
                      setMagicLinkSent(false);
                      setShowMagicLink(false);
                    }}
                  >
                    Back to Password Login
                  </Button>
                )}
              </div>
            </form>
          </Form>

          <div className="mt-6 text-center text-sm">
            <p className="text-gray-600">
              Don't have an account?{" "}
              <Link href="/register" className="text-supermom-primary hover:underline font-medium">
                Sign up for free
              </Link>
            </p>
          </div>

          {/* Account recovery help */}
          {loginAttempts >= 2 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Need help logging in?</h4>
              <div className="text-xs text-blue-700 space-y-1">
                <p>• <Link href="/forgot-password" className="underline">Reset your password</Link></p>
                <p>• Check that Caps Lock is off</p>
                <p>• Make sure you're using the correct email address</p>
                <p>• Try copying and pasting your password to avoid typos</p>
              </div>
            </div>
          )}

          <div className="mt-4 text-center">
            <Link href="/" className="text-sm text-gray-500 hover:text-supermom-primary">
              ← Back to home
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
