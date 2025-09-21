import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { storage } from '@/lib/storage';
import Stripe from 'stripe';
import { z } from 'zod';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_your_key_here', {
  apiVersion: '2024-12-18.acacia',
});

const verifySchema = z.object({
  sessionId: z.string().min(1, "Session ID is required")
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();
    const { sessionId } = verifySchema.parse(body);
    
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

    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (!session) {
      return NextResponse.json(
        { message: "Invalid session" },
        { status: 400 }
      );
    }

    if (session.payment_status !== 'paid') {
      return NextResponse.json(
        { message: "Payment not completed" },
        { status: 400 }
      );
    }

    // Get the subscription from the session
    const subscriptionId = session.subscription as string;
    if (!subscriptionId) {
      return NextResponse.json(
        { message: "No subscription found in session" },
        { status: 400 }
      );
    }

    // Retrieve subscription details from Stripe
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    
    // Update user with subscription info
    await storage.updateUserStripeInfo(
      user.id,
      session.customer as string,
      subscriptionId
    );
    
    await storage.updateUserSubscriptionStatus(user.id, subscription.status);

    return NextResponse.json({
      success: true,
      message: "Subscription verified successfully",
      subscription: {
        id: subscriptionId,
        status: subscription.status,
        customerId: session.customer
      }
    });
  } catch (error: any) {
    console.error('Verify subscription error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: error.errors[0].message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { message: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
