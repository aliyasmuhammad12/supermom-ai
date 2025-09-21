import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_your_key_here', {
  apiVersion: '2024-12-18.acacia',
});

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'Missing stripe-signature header' },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_your_webhook_secret_here';
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        
        // Find user by Stripe customer ID
        const users = await storage.getAllUsers();
        const user = users.find(u => u.stripeCustomerId === customerId);
        
        if (user) {
          await storage.updateUserStripeInfo(
            user.id,
            customerId,
            subscription.id
          );
          
          await storage.updateUserSubscriptionStatus(
            user.id,
            subscription.status
          );
          
          console.log(`Updated subscription for user ${user.id}: ${subscription.status}`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        
        // Find user by Stripe customer ID
        const users = await storage.getAllUsers();
        const user = users.find(u => u.stripeCustomerId === customerId);
        
        if (user) {
          await storage.updateUserSubscriptionStatus(user.id, 'canceled');
          console.log(`Canceled subscription for user ${user.id}`);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;
        
        // Find user by Stripe customer ID
        const users = await storage.getAllUsers();
        const user = users.find(u => u.stripeCustomerId === customerId);
        
        if (user) {
          await storage.updateUserSubscriptionStatus(user.id, 'active');
          console.log(`Payment succeeded for user ${user.id}`);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;
        
        // Find user by Stripe customer ID
        const users = await storage.getAllUsers();
        const user = users.find(u => u.stripeCustomerId === customerId);
        
        if (user) {
          await storage.updateUserSubscriptionStatus(user.id, 'past_due');
          console.log(`Payment failed for user ${user.id}`);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
