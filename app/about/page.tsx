"use client"

import { Navigation } from "@/components/navigation";
import { LogoLarge } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { EmailCapture } from "@/components/email-capture";
import { useState } from "react";
import Image from "next/image";

export default function About() {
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
              Built by a Mom, <span className="text-supermom-primary">for Moms</span>
            </h1>
            
            <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-8 px-6 lg:px-16">
              Step into a smarter, calmer, and more connected life journey with SuperMomAI—because you deserve it.
            </p>
          </div>
        </div>
      </section>

      {/* Founder Story Section */}
      <section className="py-20 bg-supermom-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <Image 
                src="/assets/jenn-profile.png" 
                alt="Jenn - Founder of SuperMomAI, engineer and mom" 
                width={800}
                height={600}
                className="rounded-2xl shadow-lg w-full"
              />
            </div>
            <div>
              <h2 className="font-playfair text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Meet Jenn, Your AI Architect
              </h2>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed px-4 lg:px-8">
                Hi, I'm Jenn—an engineer, innovator, and mom on a mission. With over 20 years of experience in mechanical engineering and product development, I've spent my career solving complex problems and bringing ideas to life. But my most rewarding (and challenging) role? Being a mom to my energetic 3-year-old daughter, Maxine, and a stepmom to my whip-smart 16-year-old daughter, Lou Ellen.
              </p>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed px-4 lg:px-8">
                Through my journey, I've seen firsthand how incredible moms are at managing it all—from running households to juggling careers, businesses and communities to raising kind, capable kids. Yet, I noticed that when it came to leveraging tools like AI to make life easier, many moms felt too overwhelmed to even start.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed px-4 lg:px-8">
                Even as someone deeply familiar with tech, it took me countless hours to train AI to meet my needs and speak my language. I realized moms deserve better. They deserve a tool that's already set up, intuitive, and ready to empower them in the moments that matter most.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-supermom-soft-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Our Mission
            </h2>
            <p className="text-xl text-gray-600 max-w-5xl mx-auto px-6 lg:px-20">
              To create technology that truly serves mothers and families, respecting their intelligence, protecting their privacy, and honoring their incredible capacity to shape the future.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="font-playfair text-xl font-semibold mb-4 text-supermom-primary">Privacy First</h3>
              <p className="text-gray-600">Your conversations stay private. We don't sell your struggles for profit or harvest your thoughts for someone else's gain.</p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="font-playfair text-xl font-semibold mb-4 text-supermom-coral">Mom-Centered Design</h3>
              <p className="text-gray-600">Built specifically for the unique challenges and joys of motherhood, not another generic "optimize yourself" app.</p>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-lg">
              <h3 className="font-playfair text-xl font-semibold mb-4 text-supermom-teal">Authentic Support</h3>
              <p className="text-gray-600">Real solutions for real mom problems, grounded in evidence-based parenting approaches and genuine understanding.</p>
            </div>
          </div>

          <div className="text-center bg-white rounded-2xl p-12 shadow-lg">
            <h3 className="font-playfair text-2xl font-semibold mb-4">Ready to experience the difference?</h3>
            <p className="text-gray-600 mb-8">Join thousands of moms who've found their perfect AI sidekick.</p>
            <Button 
              onClick={() => setShowEmailCapture(true)}
              className="!bg-supermom-primary hover:!bg-supermom-primary-light !text-white !px-8 !py-4 !rounded-xl !text-lg !font-semibold !transition-all !duration-300 !shadow-lg hover:!shadow-xl !transform hover:!-translate-y-1"
            >
              Try it for free
            </Button>
            <p className="text-sm text-gray-500 mt-4">
              Only $8/mo. for our first 1000 moms.<br/>
              Less than your dog's monthly chew toy budget.
            </p>
          </div>
        </div>
      </section>

      <EmailCapture />
    </div>
  );
}
