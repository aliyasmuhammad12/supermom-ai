"use client"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Logo } from "@/components/logo";
import { Check, CreditCard, RefreshCw } from "lucide-react";

interface TrialModalProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  userEmail?: string;
  mandatory?: boolean; // If true, modal cannot be dismissed
  onLogout?: () => void; // Callback for logout when modal is closed
}

export function TrialModal({ open, onOpenChange, userEmail, mandatory = false, onLogout }: TrialModalProps) {
  const [isStartingTrial, setIsStartingTrial] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleStartTrial = async () => {
    setIsStartingTrial(true);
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
      toast({
        title: "Error starting trial",
        description: error.message || "Please try again.",
        variant: "destructive"
      });
      setIsStartingTrial(false);
    }
  };

  const handleMaybeLater = () => {
    if (!mandatory && onOpenChange) {
      onOpenChange(false);
    }
  };

  const handleSyncSubscription = async () => {
    setIsSyncing(true);
    try {
      const response = await fetch("/api/stripe/manual-update", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast({
          title: "Subscription Synced!",
          description: "Your subscription status has been updated.",
        });
        
        // Redirect to chat or dashboard after successful sync
        router.push("/chat");
        
        // Close modal if successful
        if (onOpenChange) {
          onOpenChange(false);
        }
      } else {
        toast({
          title: "No subscription found",
          description: data.message || "Please complete your payment first.",
          variant: "destructive"
        });
      }
    } catch (error: any) {
      toast({
        title: "Sync failed",
        description: "Please try again or contact support.",
        variant: "destructive"
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClose = () => {
    if (mandatory && onLogout) {
      // For mandatory modal, closing should log the user out
      onLogout();
    } else if (!mandatory && onOpenChange) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog 
      open={open} 
      onOpenChange={mandatory ? handleClose : onOpenChange}
    >
      <DialogContent 
        className="sm:max-w-lg max-h-[90vh] overflow-y-auto"
        onPointerDownOutside={mandatory ? (e) => e.preventDefault() : undefined}
        onEscapeKeyDown={mandatory ? (e) => e.preventDefault() : undefined}
      >
        <DialogHeader>
          <div className="flex justify-center mb-4">
            <Logo className="w-12 h-12 text-supermom-primary" />
          </div>
          <DialogTitle className="font-playfair text-2xl font-bold text-supermom-primary text-center">
            {mandatory ? "Start Your Trial to Continue" : "Start Your Free Trial"}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="text-left">
            <p className="text-gray-700 mb-6 text-lg font-medium">
              SuperMomAI gives you:
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start text-sm">
              <Check className="text-supermom-primary mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>Feel clear, calm and in control—in less than 3 minutes a day</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-supermom-primary mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>A custom AI built to lighten your mental load—fast</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-supermom-primary mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>Smart answers for real mom problems—not generic robot responses</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-supermom-primary mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>The power of advanced AI, without the noise or overwhelm</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-supermom-primary mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>Support to help you stay centered, organized, and one step ahead</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-supermom-primary mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>Created by a woman, for women—not another "optimize yourself" app</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-supermom-primary mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span>Your conversations stay private—we <strong>don't sell your struggles for profit</strong></span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-gray-400 mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span className="text-gray-500">Guardrails to keep your emotional and informational safety intact</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-gray-400 mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span className="text-gray-500">Zero tracking, zero ad targeting, zero creepy data use</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-gray-400 mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span className="text-gray-500">Think of it as your Supermom sidekick—smart, calm, always on your side</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-gray-400 mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span className="text-gray-500">Works on your phone, computer, anywhere you need backup</span>
            </div>
            <div className="flex items-start text-sm">
              <Check className="text-gray-400 mr-3 h-4 w-4 flex-shrink-0 mt-0.5" />
              <span className="text-gray-500">Cancel anytime. No pressure. Just peace of mind.</span>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <p className="text-orange-800 text-sm font-medium">
              🔥 Try it FREE for 3 days. Then just $8/month and you'll know in 5 minutes if it changes everything.
            </p>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={handleStartTrial}
              className="!w-full !bg-supermom-primary hover:!bg-supermom-primary-light !h-12 !text-lg"
              disabled={isStartingTrial}
            >
              {isStartingTrial ? (
                "Starting trial..."
              ) : (
                <>
                  <CreditCard className="mr-2 h-5 w-5" />
                  Start Your Free 3 Day Trial
                </>
              )}
            </Button>
            
            <div className="border-t border-gray-200 pt-3 mt-4">
              <p className="text-sm text-gray-600 mb-2 text-center">
                Already completed payment? Sync your subscription:
              </p>
              <Button 
                onClick={handleSyncSubscription}
                disabled={isSyncing}
                variant="outline"
                className="!w-full"
                data-testid="button-sync-subscription"
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
                {isSyncing ? "Syncing..." : "Sync Subscription Status"}
              </Button>
            </div>
            
            {!mandatory && (
              <Button 
                variant="ghost" 
                onClick={handleMaybeLater}
                className="!w-full !text-gray-600 hover:!text-supermom-primary"
                disabled={isStartingTrial}
              >
                Maybe later
              </Button>
            )}
          </div>

          <p className="text-xs text-gray-500 text-center">
            By starting your trial, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
