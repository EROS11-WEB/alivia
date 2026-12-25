import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createAdminClient } from '@/lib/supabase/admin';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

if (!stripeSecretKey) {
  throw new Error('Falta STRIPE_SECRET_KEY.');
}

const stripe = new Stripe(stripeSecretKey);

type Plan = 'monthly' | 'quarterly' | 'yearly';

function isPlan(value: string | undefined): value is Plan {
  return (
    value === 'monthly' ||
    value === 'quarterly' ||
    value === 'yearly'
  );
}

function getAliviaStatus(
  stripeStatus: Stripe.Subscription.Status
):
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'expired' {
  if (stripeStatus === 'trialing') return 'trialing';
  if (stripeStatus === 'active') return 'active';
  if (stripeStatus === 'past_due') return 'past_due';
  if (stripeStatus === 'canceled') return 'canceled';

  return 'expired';
}

export async function POST(request: Request) {
  if (!webhookSecret) {
    return NextResponse.json(
      { error: 'Falta STRIPE_WEBHOOK_SECRET.' },
      { status: 500 }
    );
  }

  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'Falta la firma de Stripe.' },
      { status: 400 }
    );
  }

  const body = await request.text();

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return NextResponse.json(
      { error: 'Firma de webhook inválida.' },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;

      const userId = session.metadata?.user_id;
      const plan = session.metadata?.plan;

      if (!userId || !isPlan(plan)) {
        return NextResponse.json(
          { error: 'Faltan metadatos del usuario o plan.' },
          { status: 400 }
        );
      }

      const customerId =
        typeof session.customer === 'string' ? session.customer : null;

      const subscriptionId =
        typeof session.subscription === 'string'
          ? session.subscription
          : null;

      const { error } = await admin.from('user_subscriptions').upsert(
        {
          user_id: userId,
          plan,
          status: 'trialing',
          provider: 'stripe',
          provider_customer_id: customerId,
          provider_subscription_id: subscriptionId,
        },
        {
          onConflict: 'user_id',
        }
      );

      if (error) {
        throw error;
      }
    }

    if (
      event.type === 'customer.subscription.created' ||
      event.type === 'customer.subscription.updated' ||
      event.type === 'customer.subscription.deleted'
    ) {
      const subscription = event.data.object as Stripe.Subscription;

      const userId = subscription.metadata?.user_id;
      const plan = subscription.metadata?.plan;

      // Si no hay metadata, Stripe recibe el evento correctamente,
      // pero no modificamos ningún usuario de ALIVIA.
      if (!userId || !isPlan(plan)) {
        return NextResponse.json({ received: true });
      }

      const customerId =
        typeof subscription.customer === 'string'
          ? subscription.customer
          : null;

      // En la versión actual del SDK, estas fechas pertenecen
      // al primer elemento/precio de la suscripción.
      const firstItem = subscription.items.data[0];

      const currentPeriodEndsAt = firstItem?.current_period_end
        ? new Date(firstItem.current_period_end * 1000).toISOString()
        : null;

      const trialEndsAt = subscription.trial_end
        ? new Date(subscription.trial_end * 1000).toISOString()
        : null;

      const { error } = await admin.from('user_subscriptions').upsert(
        {
          user_id: userId,
          plan,
          status: getAliviaStatus(subscription.status),
          provider: 'stripe',
          provider_customer_id: customerId,
          provider_subscription_id: subscription.id,
          trial_ends_at: trialEndsAt,
          current_period_ends_at: currentPeriodEndsAt,
          cancel_at_period_end: subscription.cancel_at_period_end,
        },
        {
          onConflict: 'user_id',
        }
      );

      if (error) {
        throw error;
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json(
      { error: 'No se pudo actualizar la suscripción en ALIVIA.' },
      { status: 500 }
    );
  }
}