"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Check, Star } from "lucide-react";

interface SubscriptionTrialModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SubscriptionTrialModal({ open, onOpenChange }: SubscriptionTrialModalProps) {
  const router = useRouter();

  const handleStartTrial = () => {
    onOpenChange(false);
    router.push("/subscribe");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-playfair text-2xl font-bold text-gray-900">
            Start Your Free 3 Day Trial
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="bg-supermom-coral/10 rounded-xl p-6 mb-6">
            <div className="flex items-center mb-2">
              <Star className="text-supermom-coral text-xl mr-2 h-5 w-5" />
              <span className="font-semibold text-supermom-coral">3-Day Free Trial</span>
            </div>
            <p className="text-gray-700">Try everything risk-free. If it doesn't change your daily life, cancel before the trial ends—no charge, no questions asked.</p>
          </div>

          <h3 className="font-lato text-xl font-semibold text-gray-900">
            SuperMomAI gives you:
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
              <span>Feel clear, calm and in control—in less than 3 minutes a day</span>
            </div>
            <div className="flex items-start">
              <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
              <span>A custom AI built to lighten your mental load—fast</span>
            </div>
            <div className="flex items-start">
              <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
              <span>Smart answers for real mom problems—not generic robot responses</span>
            </div>
            <div className="flex items-start">
              <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
              <span>The power of advanced AI, without the noise or overwhelm</span>
            </div>
            <div className="flex items-start">
              <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
              <span>Support to help you stay centered, organized, and one step ahead</span>
            </div>
            <div className="flex items-start">
              <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
              <span>Created by a woman, for women—not another "optimize yourself" app</span>
            </div>
            <div className="flex items-start">
              <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
              <span>Your conversations stay private—we don't sell your struggles for profit</span>
            </div>
            <div className="flex items-start">
              <Check className="text-supermom-primary text-lg mr-3 mt-1 h-5 w-5" />
              <span>Unlimited conversations and support when you need it most</span>
            </div>
          </div>

          <div className="bg-supermom-primary/5 rounded-xl p-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-supermom-primary mb-1">$8/month</div>
              <div className="text-sm text-gray-600 mb-4">50% off for our first 1,000 members</div>
              <p className="text-sm text-gray-600 mb-4">
                Less than a pack of batteries for those blessedly obnoxious noisy toys.
              </p>
            </div>
          </div>

          <Button
            onClick={handleStartTrial}
            className="w-full bg-supermom-primary hover:bg-supermom-primary-light text-white py-4 text-lg font-semibold"
          >
            Start Your Free Trial Now
          </Button>

          <p className="text-xs text-gray-500 text-center">
            By starting your trial, you agree to our Terms of Service and Privacy Policy.
            Cancel anytime during your trial at no charge.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
