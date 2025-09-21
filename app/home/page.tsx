"use client"

import Image from "next/image";
import { Navigation } from "@/components/navigation";
import { LogoLarge } from "@/components/logo";
import { EmailCapture } from "@/components/email-capture";
import { 
  Brain, 
  Heart, 
  CheckSquare, 
  MessageCircle, 
  GraduationCap, 
  Shield,
  Wallet,
  Car,
  Star,
  Check,
  X,
  Coffee,
  Sparkles
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen bg-supermom-warm-white">
      <Navigation />
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-supermom-cream to-supermom-warm-white min-h-screen flex flex-col lg:justify-start lg:py-16">
        <div className="max-w-7xl mx-auto px-6 xs:px-8 sm:px-10 lg:px-16 w-full">
          <div className="text-center max-w-4xl lg:max-w-6xl mx-auto pt-16 lg:pt-32">
            {/* Logo with much more space from top for Pixel 9 Pro XL */}
            <div className="mb-2 xs:mb-4 sm:mb-2 md:mb-3 lg:mb-8">
              <LogoLarge className="w-14 h-14 xs:w-16 xs:h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-40 lg:h-40 mx-auto mb-2 xs:mb-3 sm:mb-2 md:mb-3 lg:mb-8 text-supermom-primary" />
            </div>
            
            {/* Double-sized desktop text with tighter line spacing */}
            <h1 className="font-playfair text-3xl xs:text-4xl sm:text-6xl md:text-7xl lg:text-[6rem] lg:leading-[6rem] xl:text-6xl xl:leading-none font-bold text-gray-900 mb-6 xs:mb-8 sm:mb-10 md:mb-12 lg:mb-20 xl:mb-6 leading-tight">
              Finally, an AI that<br/>
              <span className="text-supermom-primary">doesn't spy on you.</span>
            </h1>
            
            <p className="text-lg xs:text-xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-4xl text-gray-600 mb-4 xs:mb-6 sm:mb-8 md:mb-10 lg:mb-16 xl:mb-4 font-lato">
              <span className="font-semibold text-supermom-primary">SuperMomAI: The chatbot that actually has your back</span>
            </p>
            
            <p className="text-base xs:text-lg sm:text-2xl md:text-3xl lg:text-4xl xl:text-2xl text-gray-600 mb-6 xs:mb-8 sm:mb-10 md:mb-12 lg:mb-20 xl:mb-12 max-w-3xl lg:max-w-5xl xl:max-w-2xl mx-auto">
              Tired of tech bros harvesting your thoughts? Fed up with AI companies treating you like a product? We get it. That's why SuperMomAI exists.
            </p>
            
            <div className="lg:scale-125 lg:mb-16">
              <EmailCapture className="mb-3 xs:mb-4 sm:mb-6 md:mb-8 lg:mb-6" />
              
              <p className="text-xs xs:text-sm sm:text-base md:text-lg lg:text-xl xl:text-base text-gray-500 mb-4 xs:mb-5 sm:mb-6 md:mb-7 lg:mb-8">
                Already have an account? <a href="/login" className="text-supermom-primary hover:underline">Login</a>
              </p>
              
              <p className="text-xs xs:text-sm sm:text-base md:text-lg lg:text-xl xl:text-xl text-gray-500">Only $8/mo.</p>
            </div>
          </div>
        </div>
      </section>


      {/* Trust Section */}
      <section className="py-8 sm:py-12 md:py-16 bg-supermom-warm-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-playfair text-3xl md:text-4xl font-bold text-gray-900 mb-6 px-6 lg:px-16">
              While other AI companies are busy selling your conversations to the highest bidder, we're over here doing something radical: <span className="text-supermom-primary">respecting your privacy.</span>
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <div className="space-y-4">
              <h3 className="font-playfair text-xl font-semibold text-gray-900 mb-4">What we DON'T do:</h3>
              <div className="space-y-3">
                <div className="flex items-center text-red-600">
                  <X className="text-lg mr-3 h-5 w-5" />
                  <span>We don't sell your data</span>
                </div>
                <div className="flex items-center text-red-600">
                  <X className="text-lg mr-3 h-5 w-5" />
                  <span>We don't sell access to you</span>
                </div>
                <div className="flex items-center text-red-600">
                  <X className="text-lg mr-3 h-5 w-5" />
                  <span>We don't plaster ads all over your conversations</span>
                </div>
                <div className="flex items-center text-red-600">
                  <X className="text-lg mr-3 h-5 w-5" />
                  <span>We don't hand your secrets over to venture capitalists</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-playfair text-xl font-semibold text-supermom-primary mb-4">What we DO:</h3>
              <div className="bg-supermom-cream rounded p-6">
                <p className="text-lg font-semibold text-supermom-primary">Build an AI that's actually on your team.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Section */}
      <section id="product" className="py-20 bg-supermom-soft-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Unlock the Full Power of AI ChatGPT,<br/>
              <span className="text-supermom-primary">Pre-Trained for Supermoms</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-4xl mx-auto">
              Parenting is as rewarding as it is demanding. Between juggling schedules, tantrums, and teaching moments, it can feel like there's little time left to truly connect. Enter SuperMomAI: the full force of AI in an easy, pre-trained format, designed to take the mental load off your plate while empowering you to create moments that matter and find time for you.
            </p>
          </div>

          {/* Product Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            <Card className="group hover:border-supermom-primary/30 transition-all duration-300 hover:bg-white/50">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-supermom-primary/10 rounded flex items-center justify-center mb-6 group-hover:bg-supermom-primary/20 transition-colors duration-300">
                  <Brain className="text-supermom-primary text-xl h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="font-playfair text-xl font-semibold mb-4 group-hover:text-supermom-primary transition-colors duration-300">Effortless AI Power</h3>
                <p className="text-gray-600">No figuring out which version to use or wrangling with complicated settings. SuperMomAI is pre-trained and ready to save you time, stress, and mental energy.</p>
              </CardContent>
            </Card>

            <Card className="group hover:border-pink-300 transition-all duration-300 hover:bg-white/50">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-pink-100 rounded flex items-center justify-center mb-6 group-hover:bg-pink-200 transition-colors duration-300">
                  <Heart className="text-pink-600 text-xl h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-xl font-semibold mb-4 group-hover:text-pink-600 transition-colors duration-300">Modern Parenting Techniques</h3>
                <p className="text-gray-600">Grounded in evidence-based techniques, it supports conscious, respectful & gentle parenting that raises thoughtful, confident, independent kids.</p>
              </CardContent>
            </Card>

            <Card className="group hover:border-green-300 transition-all duration-300 hover:bg-white/50">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-green-100 rounded flex items-center justify-center mb-6 group-hover:bg-green-200 transition-colors duration-300">
                  <CheckSquare className="text-green-600 text-xl h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-xl font-semibold mb-4 group-hover:text-green-600 transition-colors duration-300">Your Life, Handled</h3>
                <p className="text-gray-600">SuperMomAI is your go-to for running the show—managing tasks, brainstorming, planning, and keeping everything on track. Think of it as the personal assistant you deserve, minus the hefty salary.</p>
              </CardContent>
            </Card>

            <Card className="group hover:border-supermom-primary/30 transition-all duration-300 hover:bg-white/50">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-supermom-primary/10 rounded flex items-center justify-center mb-6 group-hover:bg-supermom-primary/20 transition-colors duration-300">
                  <MessageCircle className="text-supermom-primary text-xl h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="font-playfair text-xl font-semibold mb-4 group-hover:text-supermom-primary transition-colors duration-300">Tailored Insights</h3>
                <p className="text-gray-600">From toddler antics to teenage debates, you'll always have the perfect thing to say.</p>
              </CardContent>
            </Card>

            <Card className="group hover:border-pink-300 transition-all duration-300 hover:bg-white/50">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-pink-100 rounded flex items-center justify-center mb-6 group-hover:bg-pink-200 transition-colors duration-300">
                  <GraduationCap className="text-pink-600 text-xl h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-xl font-semibold mb-4 group-hover:text-pink-600 transition-colors duration-300">Montessori Mastery</h3>
                <p className="text-gray-600">Spark curiosity and independence with tips rooted in Montessori principles.</p>
              </CardContent>
            </Card>

            <Card className="group hover:border-green-300 transition-all duration-300 hover:bg-white/50">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-green-100 rounded flex items-center justify-center mb-6 group-hover:bg-green-200 transition-colors duration-300">
                  <Shield className="text-green-600 text-xl h-6 w-6 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <h3 className="text-xl font-semibold mb-4 group-hover:text-green-600 transition-colors duration-300">Emotional Hype Squad</h3>
                <p className="text-gray-600">Here to lift the weight off your shoulders and remind you daily that you're doing an amazing job—even when it doesn't feel like it.</p>
              </CardContent>
            </Card>
          </div>

          {/* CTA Section */}
          <div className="text-center bg-white rounded p-12 border border-gray-100">
            <h3 className="text-2xl font-semibold mb-4">Try it for free. You deserve it.</h3>
            <p className="text-gray-600 mb-8">3 day free trial. Then only $8/mo. for our first 1000 moms.<br/>
            Less than a pack of batteries for those blessedly obnoxious noisy toys.</p>
            <EmailCapture buttonText="Check It Out" />
            <p className="text-sm text-gray-500 mt-4">
              Already have an account? <a href="/login" className="text-supermom-primary hover:underline">Login</a>
            </p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-supermom-warm-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Built by a Mom, <span className="text-supermom-primary">for Moms</span>
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <Image 
                src="/assets/jenn-profile.png" 
                alt="Jenn - Founder of SuperMomAI, engineer and mom" 
                width={500}
                height={500}
                className="rounded w-full"
              />
            </div>
            <div>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                Hi, I'm Jenn—an engineer, innovator, and mom on a mission. With over 20 years of experience in mechanical engineering and product development, I've spent my career solving complex problems and bringing ideas to life. But my most rewarding (and challenging) role? Being a mom to my energetic 3-year-old daughter, Maxine, and a stepmom to my whip-smart 16-year-old daughter, Lou Ellen.
              </p>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                Through my journey, I've seen firsthand how incredible moms are at managing it all—from running households to juggling careers, businesses and communities to raising kind, capable kids. Yet, I noticed that when it came to leveraging tools like AI to make life easier, many moms felt too overwhelmed to even start.
              </p>
              <p className="text-lg text-gray-700 leading-relaxed">
                Even as someone deeply familiar with tech, it took me countless hours to train AI to meet my needs and speak my language. I realized moms deserve better. They deserve a tool that's already set up, intuitive, and ready to empower them in the moments that matter most.
              </p>
            </div>
          </div>

          <div className="text-center">
            <p className="text-xl text-gray-700 mb-8">
              Step into a smarter, calmer, and more connected life journey with SuperMomAI—because you deserve it.
            </p>
            <EmailCapture />
            <p className="text-sm text-gray-500 mt-4">
              Only $8/mo. for our first 1000 moms.<br/>
              Less than your dog's monthly chew toy budget.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-supermom-soft-gray">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Simple, Honest, <span className="text-supermom-primary">Hassle-Free Pricing</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              One plan. All the features. No hidden fees. No fuss.<br/>
              For just $8/month (50% off for our first 1,000 members), you get the full power of AI ChatGPT—pre-trained, mom-approved, and stress-free.
            </p>
          </div>

          {/* Pricing Card */}
          <div className="max-w-2xl mx-auto">
            <Card className="shadow-2xl overflow-hidden">
              <div className="bg-supermom-primary text-white text-center py-6">
                <h3 className="font-playfair text-2xl font-bold">Supermom Membership</h3>
                <p className="text-supermom-primary-light">Everything you need, nothing you don't</p>
              </div>
              
              <CardContent className="p-8">
                <div className="text-center mb-8">
                  <div className="text-5xl font-bold text-supermom-primary mb-2">$8</div>
                  <div className="text-gray-600">per month</div>
                  <div className="text-sm text-supermom-coral font-semibold">50% off for first 1,000 members</div>
                </div>

                {/* Features List */}
                <div className="space-y-4 mb-8">
                  <div className="flex items-start">
                    <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">All Features Included:</span> No "basic" vs. "premium" nonsense. You get the whole package, right from the start.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Custom Pre-Trained ChatGPT for Moms:</span> Specifically trained to support, recognize, and celebrate moms.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Personal Assistant Power:</span> Organize your to-do list, brainstorm ideas, write emails, and more.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Gentle, Conscious Parenting Guidance:</span> Navigate challenging conversations with ease.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Privacy As A Core Principle:</span> We don't sell your data. Ever.
                    </div>
                  </div>
                  <div className="flex items-start">
                    <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
                    <div>
                      <span className="font-semibold">Feel-Good Giving:</span> 10% of profits donated to moms in need.
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <div className="mb-4">
                    <EmailCapture buttonText="Start 3-Day Free Trial" />
                  </div>
                  <p className="text-sm text-gray-500">
                    Cancel anytime—no strings attached<br/>
                    Already have an account? <a href="/login" className="text-supermom-primary hover:underline">Login</a>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Why Choose Section */}
          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-supermom-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wallet className="text-supermom-primary text-2xl h-8 w-8" />
              </div>
              <h4 className="font-semibold mb-2">No Wallet Overwhelm</h4>
              <p className="text-gray-600 text-sm">Simple plan, zero mental load</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-supermom-coral/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Brain className="text-supermom-coral text-2xl h-8 w-8" />
              </div>
              <h4 className="font-semibold mb-2">No Brain Overwhelm</h4>
              <p className="text-gray-600 text-sm">Ready to go right out of the box</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-supermom-teal/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Car className="text-supermom-teal text-2xl h-8 w-8" />
              </div>
              <h4 className="font-semibold mb-2">Test Drive</h4>
              <p className="text-gray-600 text-sm">3-day trial, cancel anytime</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-supermom-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="text-supermom-primary text-2xl h-8 w-8" />
              </div>
              <h4 className="font-semibold mb-2">Unmatched Value</h4>
              <p className="text-gray-600 text-sm">Less than a coffee these days</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-6 md:mb-0">
              <LogoLarge className="w-8 h-8 mr-3 text-white" />
              <span className="font-playfair text-xl font-semibold">SupermomAI</span>
            </div>
            
            <div className="flex flex-wrap gap-6 text-sm">
              <a href="#" className="hover:text-gray-300 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-gray-300 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-gray-300 transition-colors">Contact Us</a>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2025 SuperMomAI. Built with love by a mom, for moms.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
