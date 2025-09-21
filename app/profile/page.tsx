"use client"

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { UserProfileSetup } from "@/components/user-profile-setup";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Settings, User } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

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

  return (
    <div className="min-h-screen bg-supermom-soft-gray py-4 sm:py-8">
      <div className="container mx-auto px-3 sm:px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-supermom-primary mb-2">Profile & Settings</h1>
          <p className="text-gray-600 text-sm sm:text-base">Manage your SuperMomAI profile and account security</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="flex items-center text-base sm:text-lg">
                <User className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                Profile Setup
              </CardTitle>
              <p className="text-xs sm:text-sm text-gray-600">
                Complete your profile to get personalized AI responses
              </p>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full bg-supermom-primary hover:bg-supermom-primary-light h-10 sm:h-10 text-sm">
                <Settings className="w-4 h-4 mr-2" />
                Update Profile
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="flex items-center text-base sm:text-lg">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                Security Settings
              </CardTitle>
              <p className="text-xs sm:text-sm text-gray-600">
                Manage 2FA, account recovery, and password settings
              </p>
            </CardHeader>
            <CardContent className="pt-0">
              <Link href="/security-settings">
                <Button variant="outline" className="w-full h-10 sm:h-10 text-sm">
                  <Shield className="w-4 h-4 mr-2" />
                  Security Settings
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Profile Setup Component */}
        <UserProfileSetup />
      </div>
    </div>
  );
}
