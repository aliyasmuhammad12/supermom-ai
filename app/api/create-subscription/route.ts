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
        { message: "User not found" },
        { status: 404 }
      );
    }

    // Get user from database
    const dbUser = await storage.getUser(user.id);
    if (!dbUser) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    // If user already has a subscription, redirect to customer portal
    if (dbUser.stripeSubscriptionId) {
      const session = await stripe.billingPortal.sessions.create({
        customer: dbUser.stripeCustomerId!,
        return_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/chat`,
      });
      return NextResponse.json({ url: session.url });
    }

    let customerId = dbUser.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: dbUser.email,
        name: dbUser.name || '',
      });
      customerId = customer.id;
      await storage.updateUserStripeInfo(user.id, customerId, null);
    }

    // Create a price for the subscription
    const price = await stripe.prices.create({
      unit_amount: 800, // $8.00 in cents
      currency: 'usd',
      recurring: {
        interval: 'month',
      },
      product_data: {
        name: 'SuperMomAI Monthly Subscription',
      },
    });

    // Create Stripe Checkout Session for subscription
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{
        price: price.id,
        quantity: 1,
      }],
      mode: 'subscription',
      subscription_data: {
        trial_period_days: 3,
        metadata: {
          plan: 'supermom_basic'
        }
      },
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/chat?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/subscribe?cancelled=true`,
      metadata: {
        userId: user.id
      }
    });
    
    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error('Create subscription error:', error);
    return NextResponse.json(
      { message: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
