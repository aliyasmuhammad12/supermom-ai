"use client"

import { useState } from "react";
import Link from "next/link";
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
import { Mail, ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";
// Removed direct Supabase client - now using backend API

const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address")
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const { toast } = useToast();

  const form = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: ""
    }
  });

  const onSubmit = async (data: ForgotPasswordForm) => {
    setIsLoading(true);
    try {
      // Use our backend API for password reset
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email })
      });

      const result = await response.json();

      if (result.success) {
        setUserEmail(data.email);
        setEmailSent(true);
        toast({
          title: "Reset email sent",
          description: "Check your email for password reset instructions."
        });
      } else {
        throw new Error(result.message || "Failed to send reset email");
      }
    } catch (error: any) {
      toast({
        title: "Unable to send reset email",
        description: error.message || "Please try again or contact support.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="w-12 h-12 text-green-500" />
            </div>
            <CardTitle className="font-playfair text-2xl font-bold text-supermom-primary">
              Check Your Email
            </CardTitle>
            <p className="text-gray-600">We've sent password reset instructions</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Mail className="h-4 w-4" />
              <AlertDescription>
                We've sent a password reset link to <strong>{userEmail}</strong>. 
                Check your inbox and follow the instructions to reset your password.
              </AlertDescription>
            </Alert>

            <div className="space-y-3 text-sm text-gray-600">
              <p><strong>Didn't receive the email?</strong></p>
              <ul className="space-y-1 ml-4">
                <li>• Check your spam/junk folder</li>
                <li>• Make sure the email address is correct</li>
                <li>• Wait a few minutes for the email to arrive</li>
              </ul>
            </div>

            <div className="flex flex-col space-y-3">
              <Button 
                onClick={() => {
                  setEmailSent(false); 
                  form.reset();
                }}
                variant="outline"
                className="!w-full"
              >
                Try Different Email
              </Button>
              
              <Link href="/login">
                <Button variant="ghost" className="!w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo className="w-12 h-12 text-supermom-primary" />
          </div>
          <CardTitle className="font-playfair text-2xl font-bold text-supermom-primary">
            Reset Password
          </CardTitle>
          <p className="text-gray-600">Enter your email to receive reset instructions</p>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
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

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  We'll send you a secure link to reset your password. The link will expire in 24 hours.
                </AlertDescription>
              </Alert>

              <Button 
                type="submit" 
                className="!w-full !bg-supermom-primary hover:!bg-supermom-primary-light"
                disabled={isLoading}
              >
                {isLoading ? "Sending Reset Email..." : "Send Reset Email"}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center">
            <Link href="/login">
              <Button variant="ghost" className="text-supermom-primary hover:underline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Login
              </Button>
            </Link>
          </div>

          <div className="mt-4 text-center text-sm">
            <p className="text-gray-600">
              Don't have an account?{" "}
              <Link href="/register" className="text-supermom-primary hover:underline font-medium">
                Sign up for free
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
