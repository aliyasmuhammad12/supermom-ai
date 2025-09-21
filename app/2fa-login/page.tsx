"use client"

import { useState } from "react";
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
import { Shield, ArrowLeft, AlertCircle, Smartphone, Key } from "lucide-react";
import Link from "next/link";

const twoFactorSchema = z.object({
  code: z.string().min(6, "Code must be at least 6 characters").max(8, "Code must be at most 8 characters")
});

type TwoFactorForm = z.infer<typeof twoFactorSchema>;

export default function TwoFactorLogin() {
  const [isLoading, setIsLoading] = useState(false);
  const [useBackupCode, setUseBackupCode] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<TwoFactorForm>({
    resolver: zodResolver(twoFactorSchema),
    defaultValues: {
      code: ""
    }
  });

  const onSubmit = async (data: TwoFactorForm) => {
    setIsLoading(true);
    try {
      // Get email from localStorage or URL params (set during login)
      const email = localStorage.getItem('pending2FAEmail') || '';
      
      if (!email) {
        toast({
          title: "Session expired",
          description: "Please log in again",
          variant: "destructive"
        });
        router.push("/login");
        return;
      }

      const endpoint = useBackupCode ? "/api/auth/2fa/verify-backup" : "/api/auth/2fa/verify-login";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email,
          code: data.code 
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Clear the pending email
        localStorage.removeItem('pending2FAEmail');
        
        // Redirect based on user type
        if (result.user.isAdmin) {
          router.push("/admin");
        } else {
          router.push("/chat");
        }
        
        toast({
          title: "Login successful!",
          description: "Welcome back to SuperMomAI"
        });
      } else {
        throw new Error(result.message || "Invalid code");
      }
    } catch (error: any) {
      toast({
        title: "Invalid code",
        description: useBackupCode ? 
          "This backup code is invalid or has already been used." :
          "Please check your authenticator app and try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-md">
        <Card className="border-0 shadow-lg">
          <CardHeader className="text-center pb-6">
            <div className="flex justify-center mb-4">
              <Logo className="w-12 h-12" />
            </div>
            <CardTitle className="text-xl sm:text-2xl font-bold text-supermom-primary">
              Two-Factor Authentication
            </CardTitle>
            <p className="text-gray-600 text-sm sm:text-base mt-2">
              {useBackupCode ? 
                "Enter one of your backup codes to continue" : 
                "Enter the code from your authenticator app"
              }
            </p>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3 sm:space-y-4">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center">
                        {useBackupCode ? (
                          <>
                            <Key className="w-4 h-4 mr-2" />
                            Backup Code
                          </>
                        ) : (
                          <>
                            <Smartphone className="w-4 h-4 mr-2" />
                            Authentication Code
                          </>
                        )}
                      </FormLabel>
                      <FormControl>
                        <Input 
                          {...field}
                          type="text" 
                          placeholder={useBackupCode ? "Enter backup code" : "000000"}
                          maxLength={useBackupCode ? 8 : 6}
                          className="text-center font-mono"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {!useBackupCode && (
                  <Alert>
                    <Smartphone className="h-4 w-4" />
                    <AlertDescription>
                      Open your authenticator app (Google Authenticator, Authy, etc.) and enter the 6-digit code for SuperMomAI.
                    </AlertDescription>
                  </Alert>
                )}

                <Button 
                  type="submit"
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? (
                    <>
                      <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" />
                      Verify Code
                    </>
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-4 text-center">
              <Button
                variant="link"
                onClick={() => setUseBackupCode(!useBackupCode)}
                className="text-sm"
              >
                {useBackupCode ? 
                  "Use authenticator app instead" : 
                  "Use backup code instead"
                }
              </Button>
            </div>

            <div className="mt-6 pt-4 border-t">
              <Link href="/login">
                <Button variant="ghost" className="w-full text-sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Login
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
