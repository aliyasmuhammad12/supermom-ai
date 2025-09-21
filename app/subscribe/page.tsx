"use client"

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/logo";
import { Check, CreditCard, Shield, Heart } from "lucide-react";

export default function Subscribe() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = async () => {
    setIsLoading(true);
    
    try {
      const response = await fetch("/api/create-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      
      const data = await response.json();
      
      if (data.url) {
        // Redirect to Stripe checkout
        window.location.href = data.url;
      } else {
        throw new Error(data.message || "Failed to create subscription");
      }
    } catch (error: any) {
      console.error("Subscription error:", error);
      alert(`Subscription failed: ${error.message || "Please try again."}`);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link href="/home" className="flex items-center">
              <Logo className="w-8 h-8 mr-2" />
              <span className="text-xl font-semibold">SuperMomAI</span>
            </Link>
            <Link href="/login">
              <Button variant="outline">Login</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Start Your SuperMomAI Journey
          </h1>
          <p className="text-xl text-gray-600">
            Join thousands of moms who are already using AI to make parenting easier.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Pricing Card */}
          <Card className="shadow-lg">
            <CardHeader className="text-center bg-supermom-primary text-white">
              <CardTitle className="text-2xl">SuperMom Membership</CardTitle>
              <p className="text-supermom-primary-light">Everything you need, nothing you don't</p>
            </CardHeader>
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <div className="text-5xl font-bold text-supermom-primary mb-2">$8</div>
                <div className="text-gray-600">per month</div>
                <div className="text-sm text-pink-600 font-semibold">50% off for first 1,000 members</div>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-center">
                  <Check className="text-supermom-primary mr-3 h-5 w-5" />
                  <span>3-day free trial</span>
                </div>
                <div className="flex items-center">
                  <Check className="text-supermom-primary mr-3 h-5 w-5" />
                  <span>Unlimited conversations</span>
                </div>
                <div className="flex items-center">
                  <Check className="text-supermom-primary mr-3 h-5 w-5" />
                  <span>Personalized parenting advice</span>
                </div>
                <div className="flex items-center">
                  <Check className="text-supermom-primary mr-3 h-5 w-5" />
                  <span>Life organization tools</span>
                </div>
                <div className="flex items-center">
                  <Check className="text-supermom-primary mr-3 h-5 w-5" />
                  <span>Privacy-first approach</span>
                </div>
                <div className="flex items-center">
                  <Check className="text-supermom-primary mr-3 h-5 w-5" />
                  <span>Cancel anytime</span>
                </div>
              </div>

              <Button
                onClick={handleSubscribe}
                disabled={isLoading}
                className="w-full"
                size="lg"
              >
                {isLoading ? "Processing..." : "Start Free Trial"}
              </Button>

              <p className="text-xs text-gray-500 text-center mt-4">
                By subscribing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </CardContent>
          </Card>

          {/* Benefits */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start">
                  <Shield className="text-green-600 mr-4 mt-1 h-6 w-6" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Privacy First</h3>
                    <p className="text-gray-600">
                      We don't sell your data or conversations. Your privacy is our core principle.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start">
                  <Heart className="text-pink-600 mr-4 mt-1 h-6 w-6" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Mom-Focused</h3>
                    <p className="text-gray-600">
                      Built by a mom, for moms. Every feature is designed with your needs in mind.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-start">
                  <CreditCard className="text-supermom-primary mr-4 mt-1 h-6 w-6" />
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Simple Pricing</h3>
                    <p className="text-gray-600">
                      One plan, all features. No confusing tiers or hidden costs.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* FAQ */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-6 text-left">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">How does the free trial work?</h3>
                <p className="text-gray-600 text-sm">
                  You get full access to all features for 3 days. No credit card required to start.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
                <p className="text-gray-600 text-sm">
                  Yes! Cancel your subscription anytime with no penalties or fees.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">Is my data safe?</h3>
                <p className="text-gray-600 text-sm">
                  Absolutely. We use enterprise-grade security and never sell your data.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">What if I need help?</h3>
                <p className="text-gray-600 text-sm">
                  Our support team is here to help. Contact us anytime for assistance.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
