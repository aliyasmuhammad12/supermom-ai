"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Logo } from "@/components/logo";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";

export default function AuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Get the URL hash parameters
        const hash = window.location.hash?.startsWith("#") ? window.location.hash.slice(1) : "";
        const hashParams = new URLSearchParams(hash);
        const accessToken = hashParams.get("access_token");
        const refreshToken = hashParams.get("refresh_token");
        const type = hashParams.get("type");

        console.log("Auth callback received:", { type, accessToken: !!accessToken });

        if (type === "recovery" && accessToken) {
          // Handle password recovery
          setStatus('success');
          setMessage('Password reset successful! You can now log in with your new password.');
          
          // Redirect to login after a short delay
          setTimeout(() => {
            router.push('/login');
          }, 3000);
        } else if (type === "signup" && accessToken) {
          // Handle email confirmation
          setStatus('success');
          setMessage('Email confirmed successfully! You can now log in.');
          
          // Redirect to login after a short delay
          setTimeout(() => {
            router.push('/login');
          }, 3000);
        } else {
          setStatus('error');
          setMessage('Invalid or expired authentication link. Please try again.');
        }
      } catch (error) {
        console.error("Auth callback error:", error);
        setStatus('error');
        setMessage('An error occurred during authentication. Please try again.');
      }
    };

    handleAuthCallback();
  }, [router]);

  return (
    <div className="min-h-screen bg-supermom-soft-gray flex items-center justify-center p-3 sm:p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo className="w-12 h-12" />
          </div>
          <CardTitle className="text-xl sm:text-2xl font-bold text-supermom-primary">
            Authentication
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 sm:px-6">
          {status === 'loading' && (
            <div className="text-center space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-supermom-primary mx-auto" />
              <p className="text-gray-600">Processing authentication...</p>
            </div>
          )}

          {status === 'success' && (
            <Alert className="bg-green-50 border-green-200 text-green-800">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                {message}
              </AlertDescription>
            </Alert>
          )}

          {status === 'error' && (
            <Alert className="bg-red-50 border-red-200 text-red-800">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {message}
              </AlertDescription>
            </Alert>
          )}

          {status !== 'loading' && (
            <div className="mt-6 text-center">
              <button
                onClick={() => router.push('/login')}
                className="text-sm text-supermom-primary hover:text-supermom-primary-dark underline"
              >
                Go to Login
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
