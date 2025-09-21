"use client"

import { Navigation } from "@/components/navigation";
import { LogoLarge } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmailCapture } from "@/components/email-capture";
import { useState } from "react";
import { Check, X, Star, Shield, Heart, Zap } from "lucide-react";

export default function Pricing() {
  const [showEmailCapture, setShowEmailCapture] = useState(false);

  return (
    <div className="min-h-screen bg-supermom-warm-white">
      <Navigation />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-supermom-cream to-supermom-warm-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="mb-8">
              <LogoLarge className="w-16 h-16 mx-auto mb-6 !text-supermom-primary" />
            </div>
            
            <h1 className="font-playfair text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Simple, Honest, <span className="!text-supermom-primary">Hassle-Free Pricing</span>
            </h1>
            
            <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-8 px-6 lg:px-16">
              One plan. All the features. No hidden fees. No fuss.<br/>
              For just $8/month (50% off for our first 1,000 members), you get the full power of AI ChatGPT—pre-trained, mom-approved, and stress-free.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Card */}
      <section className="py-20 bg-supermom-soft-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto">
            <Card className="shadow-2xl overflow-hidden">
              <div className="bg-supermom-primary text-white text-center py-6">
                <h3 className="font-playfair text-2xl font-bold">Supermom Membership</h3>
                <p className="!text-supermom-primary-light">Everything you need, nothing you don't</p>
              </div>
              
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <div className="text-5xl font-bold !text-supermom-primary mb-2">$8</div>
                  <div className="text-gray-600">per month</div>
                  <div className="text-sm text-supermom-coral font-semibold">50% off for first 1,000 members</div>
                </div>

                {/* Features List */}
                <div className="space-y-4 mb-8">
                  <div className="flex items-start">
                    <Check className="!text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">All Features Included:</span> No "basic" vs. "premium" nonsense. You get the whole package, right from the start.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="!text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Unlimited Conversations:</span> Chat as much as you need. No artificial limits on support when you need it most.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="!text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Privacy Guaranteed:</span> Your conversations stay yours. No selling, no harvesting, no creepy data practices.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="!text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Expert-Level Parenting Support:</span> Evidence-based advice rooted in gentle, conscious parenting principles.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="!text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Life Management Tools:</span> From meal planning to schedule juggling—consider it handled.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="!text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Multi-Device Access:</span> Use it on your phone, computer, tablet—wherever life takes you.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="!text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Cancel Anytime:</span> No contracts, no guilt trips. Just flexibility when your needs change.
                    </div>
                  </div>
                </div>

                <div className="bg-supermom-coral/10 rounded-xl p-6 mb-8">
                  <div className="flex items-center mb-2">
                    <Star className="text-supermom-coral text-xl mr-2 h-5 w-5" />
                    <span className="font-semibold text-supermom-coral">3-Day Free Trial Included</span>
                  </div>
                  <p className="text-gray-700">Try everything risk-free. If it doesn't change your daily life, cancel before the trial ends—no charge, no questions asked.</p>
                </div>

                <Button 
                  onClick={() => setShowEmailCapture(true)}
                  className="!w-full !bg-supermom-primary hover:!bg-supermom-primary-light !text-white !py-4 !text-lg !font-semibold mb-6"
                >
                  Start Your Free Trial
                </Button>
                
                <p className="text-xs text-gray-500 text-center">
                  By starting your trial, you agree to our Terms of Service and Privacy Policy.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="py-20 bg-supermom-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              SuperMomAI vs. The Rest
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto px-6 lg:px-16">
              See how we stack up against other AI tools and parenting apps.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-2xl shadow-lg overflow-hidden">
              <thead className="bg-supermom-soft-gray">
                <tr>
                  <th className="text-left p-6 font-playfair text-lg font-semibold">Feature</th>
                  <th className="text-center p-6 font-playfair text-lg font-semibold !text-supermom-primary">SuperMomAI</th>
                  <th className="text-center p-6 font-playfair text-lg font-semibold text-gray-600">Generic AI</th>
                  <th className="text-center p-6 font-playfair text-lg font-semibold text-gray-600">Parenting Apps</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100">
                  <td className="p-6 font-medium">Pre-trained for parenting</td>
                  <td className="p-6 text-center"><Check className="!text-supermom-primary mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><Check className="!text-green-500 mx-auto h-5 w-5" /></td>
                </tr>
                <tr className="border-b border-gray-100 bg-supermom-cream/30">
                  <td className="p-6 font-medium">Privacy-first approach</td>
                  <td className="p-6 text-center"><Check className="!text-supermom-primary mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="p-6 font-medium">Unlimited conversations</td>
                  <td className="p-6 text-center"><Check className="!text-supermom-primary mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                </tr>
                <tr className="border-b border-gray-100 bg-supermom-cream/30">
                  <td className="p-6 font-medium">Life management support</td>
                  <td className="p-6 text-center"><Check className="!text-supermom-primary mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                </tr>
                <tr className="border-b border-gray-100">
                  <td className="p-6 font-medium">No setup required</td>
                  <td className="p-6 text-center"><Check className="!text-supermom-primary mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><Check className="!text-green-500 mx-auto h-5 w-5" /></td>
                </tr>
                <tr className="bg-supermom-cream/30">
                  <td className="p-6 font-medium">Built by a mom</td>
                  <td className="p-6 text-center"><Check className="!text-supermom-primary mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                  <td className="p-6 text-center"><X className="!text-red-500 mx-auto h-5 w-5" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-20 bg-supermom-soft-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Worth Every Penny
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto px-6 lg:px-16">
              At $8/month, SuperMomAI costs less than most of your daily expenses—but delivers exponentially more value.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-supermom-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Shield className="!text-supermom-primary h-8 w-8" />
              </div>
              <h3 className="font-playfair text-lg font-semibold mb-2">Less than a coffee</h3>
              <p className="text-gray-600 text-sm">Your daily latte costs more than 3 days of SuperMomAI</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-supermom-coral/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Heart className="text-supermom-coral h-8 w-8" />
              </div>
              <h3 className="font-playfair text-lg font-semibold mb-2">Peace of mind</h3>
              <p className="text-gray-600 text-sm">24/7 support for those overwhelming parenting moments</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-supermom-teal/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Zap className="text-supermom-teal h-8 w-8" />
              </div>
              <h3 className="font-playfair text-lg font-semibold mb-2">Time savings</h3>
              <p className="text-gray-600 text-sm">Hours of research and planning, condensed into minutes</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-supermom-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Star className="!text-supermom-primary h-8 w-8" />
              </div>
              <h3 className="font-playfair text-lg font-semibold mb-2">Your confidence</h3>
              <p className="text-gray-600 text-sm">Priceless reassurance that you're doing great</p>
            </div>
          </div>

          <div className="text-center mt-16 bg-white rounded-2xl p-12 shadow-lg">
            <h3 className="font-playfair text-2xl font-semibold mb-4">Ready to transform your daily life?</h3>
            <p className="text-gray-600 mb-8">Join the SuperMomAI family today. You deserve support that actually supports you.</p>
            <Button 
              onClick={() => setShowEmailCapture(true)}
              className="!bg-supermom-primary hover:!bg-supermom-primary-light !text-white !px-8 !py-4 !rounded-xl !text-lg !font-semibold !transition-all !duration-300 !shadow-lg hover:!shadow-xl !transform hover:!-translate-y-1"
            >
              Start Your Free Trial
            </Button>
            <p className="text-sm text-gray-500 mt-4">
              3 days free, then $8/month. Cancel anytime.
            </p>
          </div>
        </div>
      </section>

      <EmailCapture />
    </div>
  );
}