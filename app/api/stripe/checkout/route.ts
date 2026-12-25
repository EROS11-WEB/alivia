import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { z } from 'zod';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error('Falta STRIPE_SECRET_KEY.');
}

const stripe = new Stripe(stripeSecretKey);

const checkoutSchema = z.object({
  plan: z.enum(['monthly', 'quarterly', 'yearly']),
});

const priceByPlan = {
  monthly: process.env.STRIPE_PRICE_MONTHLY,
  quarterly: process.env.STRIPE_PRICE_QUARTERLY,
  yearly: process.env.STRIPE_PRICE_YEARLY,
} as const;

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const body = await request.json();
  const result = checkoutSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json({ error: 'Plan inválido' }, { status: 400 });
  }

  const { plan } = result.data;
  const priceId = priceByPlan[plan];

  if (!priceId) {
    return NextResponse.json(
      { error: 'Falta configurar el precio de este plan.' },
      { status: 500 }
    );
  }

  const { data: subscription } = await supabase
    .from('user_subscriptions')
    .select('provider_customer_id, trial_ends_at')
    .eq('user_id', user.id)
    .maybeSingle();

  const origin = new URL(request.url).origin;

  const trialEndsAt = subscription?.trial_ends_at
    ? new Date(subscription.trial_ends_at)
    : null;

  const hasActiveTrial =
    trialEndsAt !== null && trialEndsAt.getTime() > Date.now();

  const subscriptionData: Stripe.Checkout.SessionCreateParams.SubscriptionData = {
    metadata: {
      user_id: user.id,
      plan,
    },
  };

  if (hasActiveTrial && trialEndsAt) {
    subscriptionData.trial_end = Math.floor(trialEndsAt.getTime() / 1000);
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: subscription?.provider_customer_id || undefined,
    customer_email: subscription?.provider_customer_id
      ? undefined
      : user.email || undefined,
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    subscription_data: subscriptionData,
    success_url: `${origin}/cuenta?checkout=success`,
    cancel_url: `${origin}/premium?checkout=cancelled`,
    metadata: {
      user_id: user.id,
      plan,
    },
  });

  if (!session.url) {
    return NextResponse.json(
      { error: 'No se pudo crear la sesión de pago.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ url: session.url });
}