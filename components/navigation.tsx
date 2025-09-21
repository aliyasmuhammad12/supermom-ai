"use client"

import Link from "next/link";
import { Logo } from "./logo";
import { Button } from "@/components/ui/button";
import { TrialModal } from "./trial-modal";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function Navigation() {
  const [showTrialModal, setShowTrialModal] = useState(false);

  return (
    <nav className="bg-supermom-warm-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <Logo className="w-8 h-8 mr-2 sm:mr-3 text-supermom-primary" />
              <span className="font-playfair text-lg sm:text-xl font-semibold text-supermom-primary">SuperMomAI</span>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <Link href="/" className="text-gray-700 hover:text-supermom-primary px-3 py-2 text-sm font-medium transition-colors">Home</Link>
              <Link href="/product" className="text-gray-700 hover:text-supermom-primary px-3 py-2 text-sm font-medium transition-colors">Product</Link>
              <Link href="/about" className="text-gray-700 hover:text-supermom-primary px-3 py-2 text-sm font-medium transition-colors">About</Link>
              <Link href="/pricing" className="text-gray-700 hover:text-supermom-primary px-3 py-2 text-sm font-medium transition-colors">Pricing</Link>
            </div>
          </div>

          {/* Desktop Auth Links */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/login" className="text-gray-700 hover:text-supermom-primary text-sm font-medium transition-colors">
              Log In
            </Link>
            <Button 
              onClick={() => setShowTrialModal(true)}
              className="bg-supermom-primary hover:bg-supermom-primary-light text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              Try Free
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="p-2"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <SheetHeader>
                  <SheetTitle className="text-left">Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col space-y-4 mt-6">
                  <Link href="/" className="text-gray-700 hover:text-supermom-primary font-medium transition-colors text-lg">
                    Home
                  </Link>
                  <Link href="/product" className="text-gray-700 hover:text-supermom-primary font-medium transition-colors text-lg">
                    Product
                  </Link>
                  <Link href="/about" className="text-gray-700 hover:text-supermom-primary font-medium transition-colors text-lg">
                    About
                  </Link>
                  <Link href="/pricing" className="text-gray-700 hover:text-supermom-primary font-medium transition-colors text-lg">
                    Pricing
                  </Link>
                  <div className="border-t border-gray-200 my-2"></div>
                  <Link href="/login" className="text-gray-700 hover:text-supermom-primary font-medium transition-colors text-lg">
                    Log In
                  </Link>
                  <Button 
                    onClick={() => setShowTrialModal(true)}
                    className="w-full bg-supermom-primary hover:bg-supermom-primary-light text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm mt-2"
                  >
                    Try Free
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <TrialModal 
        open={showTrialModal}
        onOpenChange={setShowTrialModal}
        userEmail=""
      />
    </nav>
  );
}
