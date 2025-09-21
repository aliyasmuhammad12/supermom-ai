import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { storage } from '@/lib/storage';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_your_key_here', {
  apiVersion: '2024-12-18.acacia',
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    
    if (!user.id) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 }
      );
    }

    // Get user from database to check Stripe customer ID
    const dbUser = await storage.getUser(user.id);
    if (!dbUser) {
      return NextResponse.json(
        { success: false, message: "User not found in database" },
        { status: 404 }
      );
    }

    if (!dbUser.stripeCustomerId) {
      return NextResponse.json(
        { success: false, message: "No Stripe customer ID found" },
        { status: 400 }
      );
    }

    // Fetch customer and subscription from Stripe
    const customer = await stripe.customers.retrieve(dbUser.stripeCustomerId);
    
    if (!customer || customer.deleted) {
      return NextResponse.json(
        { success: false, message: "Stripe customer not found" },
        { status: 404 }
      );
    }

    // Get active subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: dbUser.stripeCustomerId,
      status: 'active',
      limit: 1
    });

    if (subscriptions.data.length === 0) {
      // No active subscription found
      await storage.updateUserSubscriptionStatus(user.id, 'canceled');
      return NextResponse.json(
        { success: false, message: "No active subscription found" }
      );
    }

    const subscription = subscriptions.data[0];
    
    // Update user subscription info
    await storage.updateUserStripeInfo(
      user.id,
      dbUser.stripeCustomerId,
      subscription.id
    );
    
    await storage.updateUserSubscriptionStatus(
      user.id,
      subscription.status
    );

    return NextResponse.json({
      success: true,
      message: "Subscription synced successfully",
      subscription: {
        id: subscription.id,
        status: subscription.status,
        current_period_end: subscription.current_period_end
      }
    });

  } catch (error: any) {
    console.error('Manual subscription update error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: error.message || "Failed to sync subscription" 
      },
      { status: 500 }
    );
  }
}
