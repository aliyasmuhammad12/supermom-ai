"use client"

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/logo";
import { CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";

const resetPasswordSchema = z
  .object({
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export default function ResetPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);
  const [token, setToken] = useState("");
  const [tokenValid, setTokenValid] = useState<boolean | undefined>(undefined);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  // Handle Supabase recovery link fragments, PKCE codes, or ?token
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // guard against double-run in StrictMode
    ran.current = true;

    // Fragment style: #access_token=...&refresh_token=...&type=recovery
    const hash = window.location.hash?.startsWith("#")
      ? window.location.hash.slice(1)
      : "";
    const h = new URLSearchParams(hash);
    const accessToken = h.get("access_token");
    const refreshToken = h.get("refresh_token");
    const type = h.get("type");

    // PKCE style: ?code=...
    const qs = new URLSearchParams(window.location.search);
    const codeParam = qs.get("code");

    // Legacy backend style: ?token=...
    const legacyToken = qs.get("token");

    (async () => {
      try {
        if (accessToken && refreshToken && type === "recovery") {
          // Handle Supabase recovery session
          const response = await fetch("/api/auth/recovery/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              accessToken, 
              refreshToken, 
              type: "recovery" 
            })
          });
          
          if (response.ok) {
            window.history.replaceState({}, "", window.location.pathname);
            setTokenValid(true);
            return;
          }
        }

        if (codeParam) {
          // Handle PKCE code exchange
          const response = await fetch("/api/auth/recovery/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: codeParam })
          });
          
          if (response.ok) {
            window.history.replaceState({}, "", window.location.pathname);
            setTokenValid(true);
            return;
          }
        }

        if (legacyToken) {
          setToken(legacyToken);
          const response = await fetch("/api/auth/recovery/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ token: legacyToken })
          });
          
          if (response.ok) {
            setTokenValid(true);
            return;
          }
        }

        setTokenValid(false);
        toast({
          title: "Invalid reset link",
          description: "This link is missing recovery credentials. Request a new email.",
          variant: "destructive",
        });
      } catch (err: any) {
        setTokenValid(false);
        toast({
          title: "Invalid or expired link",
          description: err?.message || "Please request a new password reset email.",
          variant: "destructive",
        });
      }
    })();
  }, [toast]);

  const onSubmit = async (data: ResetPasswordForm) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/recovery/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          newPassword: data.password,
        })
      });

      if (response.ok) {
        setResetComplete(true);
        toast({
          title: "Password updated",
          description: "You can now log in with your new password.",
        });
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to reset password");
      }
    } catch (error: any) {
      toast({
        title: "Reset failed",
        description: error?.message || "Unable to reset password. Try again.",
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
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-supermom-primary border-t-transparent rounded-full mx-auto mb-4"></div>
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
              <AlertCircle className="w-12 h-12 text-red-500" />
            </div>
            <CardTitle className="font-playfair text-2xl font-bold text-red-600">
              Invalid Reset Link
            </CardTitle>
            <p className="text-gray-600">
              This password reset link is invalid or expired
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This reset link may have expired or been used already. Reset
                links are valid for 24 hours.
              </AlertDescription>
            </Alert>

            <div className="flex flex-col space-y-3">
              <Link href="/forgot-password">
                <Button className="w-full bg-supermom-primary hover:bg-supermom-primary-light">
                  Request New Reset Link
                </Button>
              </Link>

              <Link href="/login">
                <Button variant="outline" className="w-full">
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

  // Success state
  if (resetComplete) {
    return (
      <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle className="w-12 h-12 text-green-500" />
            </div>
            <CardTitle className="font-playfair text-2xl font-bold text-supermom-primary">
              Password Reset Complete
            </CardTitle>
            <p className="text-gray-600">
              Your password has been successfully updated
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                You can now log in to your account using your new password.
              </AlertDescription>
            </Alert>

            <Link href="/login">
              <Button className="w-full bg-supermom-primary hover:bg-supermom-primary-light">
                Continue to Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Reset form
  return (
    <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo className="w-12 h-12 text-supermom-primary" />
          </div>
          <CardTitle className="font-playfair text-2xl font-bold text-supermom-primary">
            Set New Password
          </CardTitle>
          <p className="text-gray-600">
            Choose a strong password for your account
          </p>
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
                      <Input
                        type="password"
                        placeholder="Enter new password"
                        {...field}
                      />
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
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Confirm new password"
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
                  Password must be at least 6 characters long. Use a mix of
                  letters, numbers, and symbols for better security.
                </AlertDescription>
              </Alert>

              <Button
                type="submit"
                className="w-full bg-supermom-primary hover:bg-supermom-primary-light"
                disabled={isLoading}
              >
                {isLoading ? "Updating Password..." : "Update Password"}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center">
            <Link href="/login">
              <Button
                variant="ghost"
                className="text-supermom-primary hover:underline"
              >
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
