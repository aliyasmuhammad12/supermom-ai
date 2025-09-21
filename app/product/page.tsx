"use client"

import { Navigation } from "@/components/navigation";
import { LogoLarge } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmailCapture } from "@/components/email-capture";
import { useState } from "react";
import { 
  Brain, 
  Heart, 
  CheckSquare, 
  MessageCircle, 
  GraduationCap, 
  Shield
} from "lucide-react";
import Link from "next/link";

export default function Product() {
  const [showEmailCapture, setShowEmailCapture] = useState(false);

  return (
    <div className="min-h-screen bg-supermom-warm-white">
      <Navigation />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-supermom-cream to-supermom-warm-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="mb-8">
              <LogoLarge className="w-16 h-16 mx-auto mb-6 text-supermom-primary" />
            </div>
            
            <h1 className="font-playfair text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Unlock the Full Power of AI ChatGPT,<br/>
              <span className="text-supermom-primary">Pre-Trained for Supermoms</span>
            </h1>
            
            <p className="text-xl text-gray-600 max-w-5xl mx-auto mb-8 px-6 lg:px-20">
              Parenting is as rewarding as it is demanding. Between juggling schedules, tantrums, and teaching moments, it can feel like there's little time left to truly connect. Enter SuperMomAI: the full force of AI in an easy, pre-trained format, designed to take the mental load off your plate while empowering you to create moments that matter and find time for you.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                onClick={() => setShowEmailCapture(true)}
                className="!bg-supermom-primary hover:!bg-supermom-primary-light !text-white !px-8 !py-4 !rounded-xl !text-lg !font-semibold !transition-all !duration-300 !shadow-lg hover:!shadow-xl !transform hover:!-translate-y-1"
              >
                Try it for free
              </Button>
              <p className="text-sm text-gray-500">Only $8/mo.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Features Grid */}
      <section className="py-20 bg-supermom-soft-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Everything You Need to Thrive
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto px-6 lg:px-16">
              SuperMomAI combines the power of advanced AI with deep understanding of modern parenting challenges.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-supermom-primary/10 rounded-xl flex items-center justify-center mb-6">
                  <Brain className="text-supermom-primary text-xl h-6 w-6" />
                </div>
                <h3 className="font-playfair text-xl font-semibold mb-4">Effortless AI Power</h3>
                <p className="text-gray-600">No figuring out which version to use or wrangling with complicated settings. SuperMomAI is pre-trained and ready to save you time, stress, and mental energy.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-supermom-coral/10 rounded-xl flex items-center justify-center mb-6">
                  <Heart className="text-supermom-coral text-xl h-6 w-6" />
                </div>
                <h3 className="font-playfair text-xl font-semibold mb-4">Modern Parenting Techniques</h3>
                <p className="text-gray-600">Grounded in evidence-based techniques, it supports conscious, respectful & gentle parenting that raises thoughtful, confident, independent kids.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-supermom-teal/10 rounded-xl flex items-center justify-center mb-6">
                  <CheckSquare className="text-supermom-teal text-xl h-6 w-6" />
                </div>
                <h3 className="font-playfair text-xl font-semibold mb-4">Your Life, Handled</h3>
                <p className="text-gray-600">SuperMomAI is your go-to for running the show—managing tasks, brainstorming, planning, and keeping everything on track. Think of it as the personal assistant you deserve, minus the hefty salary.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-supermom-primary/10 rounded-xl flex items-center justify-center mb-6">
                  <MessageCircle className="text-supermom-primary text-xl h-6 w-6" />
                </div>
                <h3 className="font-playfair text-xl font-semibold mb-4">Tailored Insights</h3>
                <p className="text-gray-600">From toddler antics to teenage debates, you'll always have the perfect thing to say.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-supermom-coral/10 rounded-xl flex items-center justify-center mb-6">
                  <GraduationCap className="text-supermom-coral text-xl h-6 w-6" />
                </div>
                <h3 className="font-playfair text-xl font-semibold mb-4">Montessori Mastery</h3>
                <p className="text-gray-600">Spark curiosity and independence with tips rooted in Montessori principles.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-supermom-teal/10 rounded-xl flex items-center justify-center mb-6">
                  <Shield className="text-supermom-teal text-xl h-6 w-6" />
                </div>
                <h3 className="font-playfair text-xl font-semibold mb-4">Emotional Hype Squad</h3>
                <p className="text-gray-600">Here to lift the weight off your shoulders and remind you daily that you're doing an amazing job—even when it doesn't feel like it.</p>
              </CardContent>
            </Card>
          </div>

          {/* CTA Section */}
          <div className="text-center bg-white rounded-2xl p-12 shadow-lg">
            <h3 className="font-playfair text-2xl font-semibold mb-4">Try it for free. You deserve it.</h3>
            <p className="text-gray-600 mb-8">3 day free trial. Then only $8/mo. for our first 1000 moms.<br/>
            Less than a pack of batteries for those blessedly obnoxious noisy toys.</p>
            <Button 
              onClick={() => setShowEmailCapture(true)}
              className="!bg-supermom-primary hover:!bg-supermom-primary-light !text-white !px-8 !py-4 !rounded-xl !text-lg !font-semibold !transition-all !duration-300 !shadow-lg hover:!shadow-xl !transform hover:!-translate-y-1"
            >
              Check It Out
            </Button>
            <p className="text-sm text-gray-500 mt-4">
              Already have an account? <Link href="/login" className="text-supermom-primary hover:underline">Login</Link>
            </p>
          </div>
        </div>
      </section>

      <EmailCapture />
    </div>
  );
}
