"use client"

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
import { 
  ArrowLeft, 
  AlertCircle, 
  Mail, 
  CheckCircle,
  Shield,
  Key
} from "lucide-react";
import Link from "next/link";

const emailSchema = z.object({
  email: z.string().email("Please enter a valid email address")
});

const passwordSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters")
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type EmailForm = z.infer<typeof emailSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

type RecoveryStep = "email" | "sent" | "reset";

export default function AccountRecovery() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const [currentStep, setCurrentStep] = useState<RecoveryStep>("email");
  const [isLoading, setIsLoading] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [tokenValid, setTokenValid] = useState<boolean | undefined>(undefined);

  const emailForm = useForm<EmailForm>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" }
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" }
  });

  useEffect(() => {
    // Check if there's a token in the URL
    const token = searchParams.get('token');
    if (token) {
      setResetToken(token);
      validateToken(token);
    }
  }, [searchParams]);

  const validateToken = async (token: string) => {
    try {
      const response = await fetch("/api/auth/recovery/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });

      const result = await response.json();
      setTokenValid(result.success);
      
      if (result.success) {
        setCurrentStep("reset");
      } else {
        toast({
          title: "Invalid Reset Link",
          description: "This password reset link is invalid or has expired.",
          variant: "destructive"
        });
      }
    } catch (error) {
      setTokenValid(false);
      toast({
        title: "Error",
        description: "Failed to validate reset token.",
        variant: "destructive"
      });
    }
  };

  const handleEmailSubmit = async (data: EmailForm) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/recovery/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const result = await response.json();
      
      if (result.success) {
        setCurrentStep("sent");
        toast({
          title: "Reset Email Sent",
          description: result.message
        });
      } else {
        throw new Error(result.message || "Failed to send reset email");
      }
    } catch (error: any) {
      toast({
        title: "Request Failed",
        description: error.message || "Failed to send reset email",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (data: PasswordForm) => {
    if (!resetToken) return;
    
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/recovery/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: resetToken,
          password: data.password,
          confirmPassword: data.confirmPassword
        })
      });

      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "Password Reset Successfully",
          description: "Your password has been updated. Please log in with your new password."
        });
        
        // Redirect to login page
        router.push("/login");
      } else {
        throw new Error(result.message || "Failed to reset password");
      }
    } catch (error: any) {
      toast({
        title: "Reset Failed",
        description: error.message || "Failed to reset password",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderEmailStep = () => (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <Logo className="w-12 h-12" />
        </div>
        <CardTitle className="text-xl sm:text-2xl font-bold text-supermom-primary">
          Reset Your Password
        </CardTitle>
        <p className="text-gray-600 text-sm sm:text-base mt-2">
          Enter your email address and we'll send you a link to reset your password.
        </p>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        <Form {...emailForm}>
          <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="space-y-4">
            <FormField
              control={emailForm.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    Email Address
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field}
                      type="email" 
                      placeholder="Enter your email address"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                  Sending Reset Email...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  Send Reset Email
                </>
              )}
            </Button>
          </form>
        </Form>

        <div className="mt-6 text-center">
          <Link href="/login">
            <Button variant="ghost" className="text-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Login
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );

  const renderSentStep = () => (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle className="w-12 h-12 text-green-500" />
        </div>
        <CardTitle className="text-xl sm:text-2xl font-bold text-supermom-primary">
          Check Your Email
        </CardTitle>
        <p className="text-gray-600 text-sm sm:text-base mt-2">
          We've sent password reset instructions to your email address.
        </p>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        <Alert>
          <Mail className="h-4 w-4" />
          <AlertDescription>
            Please check your email and click the reset link. The link will expire in 15 minutes.
          </AlertDescription>
        </Alert>

        <div className="mt-6 space-y-3">
          <Button 
            onClick={() => setCurrentStep("email")}
            variant="outline"
            className="w-full"
          >
            Send Another Email
          </Button>
          
          <Link href="/login">
            <Button variant="ghost" className="w-full text-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Login
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );

  const renderResetStep = () => (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <Key className="w-12 h-12 text-supermom-primary" />
        </div>
        <CardTitle className="text-xl sm:text-2xl font-bold text-supermom-primary">
          Set New Password
        </CardTitle>
        <p className="text-gray-600 text-sm sm:text-base mt-2">
          Enter your new password below.
        </p>
      </CardHeader>
      <CardContent className="px-4 sm:px-6">
        <Form {...passwordForm}>
          <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4">
            <FormField
              control={passwordForm.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <Input 
                      {...field}
                      type="password" 
                      placeholder="Enter new password"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={passwordForm.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm New Password</FormLabel>
                  <FormControl>
                    <Input 
                      {...field}
                      type="password" 
                      placeholder="Confirm new password"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                  Resetting Password...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4 mr-2" />
                  Reset Password
                </>
              )}
            </Button>
          </form>
        </Form>

        <div className="mt-6 text-center">
          <Link href="/login">
            <Button variant="ghost" className="text-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Login
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );

  if (tokenValid === false) {
    return (
      <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-3 sm:p-4">
        <Card className="w-full max-w-md mx-auto">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
            <CardTitle className="text-xl sm:text-2xl font-bold text-red-600">
              Invalid Reset Link
            </CardTitle>
            <p className="text-gray-600 text-sm sm:text-base mt-2">
              This password reset link is invalid or has expired.
            </p>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 text-center">
            <Button onClick={() => setCurrentStep("email")} className="w-full mb-3">
              Request New Reset Link
            </Button>
            <Link href="/login">
              <Button variant="ghost" className="w-full text-sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-3 sm:p-4">
      {currentStep === "email" && renderEmailStep()}
      {currentStep === "sent" && renderSentStep()}
      {currentStep === "reset" && renderResetStep()}
    </div>
  );
}
