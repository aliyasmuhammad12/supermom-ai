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

    let customerId = dbUser.stripeCustomerId;
    
    // If no customer ID or it's a temporary one, create a real Stripe customer
    if (!customerId || customerId === 'temp_customer') {
      try {
        const customer = await stripe.customers.create({
          email: dbUser.email,
          name: dbUser.name || '',
        });
        customerId = customer.id;
        await storage.updateUserStripeInfo(user.id, customerId, null);
      } catch (error) {
        console.error('Error creating Stripe customer:', error);
        return NextResponse.json(
          { message: "Failed to create customer account" },
          { status: 500 }
        );
      }
    }

    // Create billing portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/chat`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    console.error('Billing portal error:', error);
    return NextResponse.json(
      { message: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
