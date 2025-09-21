"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Shield, 
  Smartphone, 
  Key, 
  Download, 
  CheckCircle, 
  AlertCircle,
  Copy,
  RefreshCw,
  Phone,
  Mail,
  ArrowLeft
} from "lucide-react";
import Link from "next/link";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password must be at least 6 characters")
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const verificationSchema = z.object({
  code: z.string().length(6, "Verification code must be 6 digits")
});

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;
type VerificationForm = z.infer<typeof verificationSchema>;

export default function SecuritySettings() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [verificationStep, setVerificationStep] = useState<"totp" | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const changePasswordForm = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    }
  });

  const verificationForm = useForm<VerificationForm>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      code: ""
    }
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/me");
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else {
          router.push("/login");
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        router.push("/login");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleEnable2FA = async () => {
    try {
      const response = await fetch("/api/auth/2fa/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });

      if (response.ok) {
        const data = await response.json();
        setQrCodeUrl(data.qrCodeUrl);
        // Store the secret temporarily for verification
        localStorage.setItem('temp2FASecret', data.secret);
        setVerificationStep("totp");
        toast({
          title: "2FA Setup Started",
          description: "Scan the QR code with your authenticator app"
        });
      } else {
        throw new Error("Failed to setup 2FA");
      }
    } catch (error: any) {
      toast({
        title: "Setup Failed",
        description: error.message || "Failed to start 2FA setup",
        variant: "destructive"
      });
    }
  };

  const handleVerify2FA = async (data: VerificationForm) => {
    try {
      const response = await fetch("/api/auth/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          token: data.code,
          secret: localStorage.getItem('temp2FASecret') // We'll need to store this temporarily
        })
      });

      if (response.ok) {
        const result = await response.json();
        setBackupCodes(result.backupCodes);
        setShowBackupCodes(true);
        setVerificationStep(null);
        localStorage.removeItem('temp2FASecret');
        
        // Refresh user data
        const userResponse = await fetch("/api/auth/me");
        if (userResponse.ok) {
          setUser(await userResponse.json());
        }

        toast({
          title: "2FA Enabled Successfully",
          description: "Your account is now protected with two-factor authentication"
        });
      } else {
        throw new Error("Invalid verification code");
      }
    } catch (error: any) {
      toast({
        title: "Invalid Code",
        description: "Please check your authenticator app and try again",
        variant: "destructive"
      });
    }
  };

  const handleDisable2FA = async () => {
    try {
      const response = await fetch("/api/auth/2fa/disable", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });

      if (response.ok) {
        // Refresh user data
        const userResponse = await fetch("/api/auth/me");
        if (userResponse.ok) {
          setUser(await userResponse.json());
        }

        toast({
          title: "2FA Disabled",
          description: "Two-factor authentication has been disabled for your account"
        });
      } else {
        throw new Error("Failed to disable 2FA");
      }
    } catch (error: any) {
      toast({
        title: "Disable Failed",
        description: error.message || "Failed to disable 2FA",
        variant: "destructive"
      });
    }
  };

  const handleChangePassword = async (data: ChangePasswordForm) => {
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        changePasswordForm.reset();
        toast({
          title: "Password Updated",
          description: "Your password has been changed successfully"
        });
      } else {
        const error = await response.json();
        throw new Error(error.message || "Failed to update password");
      }
    } catch (error: any) {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update password",
        variant: "destructive"
      });
    }
  };

  const handleGenerateBackupCodes = async () => {
    try {
      const response = await fetch("/api/auth/2fa/backup-codes", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });

      if (response.ok) {
        const data = await response.json();
        setBackupCodes(data.backupCodes);
        setShowBackupCodes(true);
        toast({
          title: "New Backup Codes Generated",
          description: "Please save these codes in a secure location"
        });
      } else {
        throw new Error("Failed to generate backup codes");
      }
    } catch (error: any) {
      toast({
        title: "Generation Failed",
        description: error.message || "Failed to generate backup codes",
        variant: "destructive"
      });
    }
  };

  const handleDownloadBackupCodes = () => {
    const content = `SuperMomAI Backup Codes\n\nGenerated: ${new Date().toLocaleString()}\n\n${backupCodes.map((code, index) => `${index + 1}. ${code}`).join('\n')}\n\nKeep these codes in a safe place. Each code can only be used once.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'supermomai-backup-codes.txt';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const handleCopyBackupCodes = () => {
    const text = backupCodes.join('\n');
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to Clipboard",
      description: "Backup codes have been copied to your clipboard"
    });
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  if (showBackupCodes) {
    return (
      <div className="min-h-screen bg-supermom-soft-gray p-3 sm:p-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                Backup Codes Generated
              </CardTitle>
              <p className="text-sm text-gray-600">
                Save these backup codes in a secure location. Each code can only be used once.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-2 font-mono text-sm">
                  {backupCodes.map((code, index) => (
                    <div key={index} className="p-2 bg-white rounded border">
                      {index + 1}. {code}
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2">
                <Button onClick={handleDownloadBackupCodes} className="flex-1">
                  <Download className="w-4 h-4 mr-2" />
                  Download as Text
                </Button>
                <Button onClick={handleCopyBackupCodes} variant="outline" className="flex-1">
                  <Copy className="w-4 h-4 mr-2" />
                  Copy to Clipboard
                </Button>
              </div>
              
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Store these codes in a safe place. If you lose access to your authenticator app, 
                  you can use these codes to log in.
                </AlertDescription>
              </Alert>
              
              <Button onClick={() => setShowBackupCodes(false)} className="w-full">
                Continue to Security Settings
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-supermom-soft-gray p-3 sm:p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-4 sm:mb-6">
          <Link href="/profile">
            <Button variant="ghost" className="mb-3 sm:mb-4 text-sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Profile
            </Button>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-supermom-primary mb-2">Security Settings</h1>
          <p className="text-gray-600 text-sm sm:text-base">Manage your account security and recovery options</p>
        </div>

        <div className="space-y-6">
          {/* Two-Factor Authentication */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="w-5 h-5 mr-2" />
                Two-Factor Authentication
              </CardTitle>
              <p className="text-sm text-gray-600">
                Add an extra layer of security to your account
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {verificationStep === "totp" ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">Scan QR Code</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Use your authenticator app to scan this QR code
                    </p>
                    {qrCodeUrl && (
                      <div className="flex justify-center">
                        <img src={qrCodeUrl} alt="QR Code for 2FA Setup" className="border rounded-lg" />
                      </div>
                    )}
                  </div>
                  
                  <Form {...verificationForm}>
                    <form onSubmit={verificationForm.handleSubmit(handleVerify2FA)} className="space-y-4">
                      <FormField
                        control={verificationForm.control}
                        name="code"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Verification Code</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="000000"
                                maxLength={6}
                                className="text-center font-mono text-lg"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <div className="flex gap-2">
                        <Button type="submit" className="flex-1">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Verify & Enable
                        </Button>
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setVerificationStep(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </Form>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${user.twoFactorEnabled ? 'bg-green-500' : 'bg-gray-300'}`} />
                      <div>
                        <p className="font-medium">Two-Factor Authentication</p>
                        <p className="text-sm text-gray-600">
                          {user.twoFactorEnabled ? "Enabled" : "Disabled"}
                        </p>
                      </div>
                    </div>
                    <Badge variant={user.twoFactorEnabled ? "default" : "secondary"}>
                      {user.twoFactorEnabled ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  
                  {user.twoFactorEnabled ? (
                    <div className="flex gap-2">
                      <Button onClick={handleGenerateBackupCodes} variant="outline">
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Generate New Backup Codes
                      </Button>
                      <Button onClick={handleDisable2FA} variant="destructive">
                        Disable 2FA
                      </Button>
                    </div>
                  ) : (
                    <Button onClick={handleEnable2FA}>
                      <Shield className="w-4 h-4 mr-2" />
                      Enable Two-Factor Authentication
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="w-5 h-5 mr-2" />
                Change Password
              </CardTitle>
              <p className="text-sm text-gray-600">
                Update your account password
              </p>
            </CardHeader>
            <CardContent>
              <Form {...changePasswordForm}>
                <form onSubmit={changePasswordForm.handleSubmit(handleChangePassword)} className="space-y-4">
                  <FormField
                    control={changePasswordForm.control}
                    name="currentPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current Password</FormLabel>
                        <FormControl>
                          <Input {...field} type="password" placeholder="Enter current password" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={changePasswordForm.control}
                    name="newPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>New Password</FormLabel>
                        <FormControl>
                          <Input {...field} type="password" placeholder="Enter new password" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={changePasswordForm.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Confirm New Password</FormLabel>
                        <FormControl>
                          <Input {...field} type="password" placeholder="Confirm new password" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button type="submit">
                    <Key className="w-4 h-4 mr-2" />
                    Update Password
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
