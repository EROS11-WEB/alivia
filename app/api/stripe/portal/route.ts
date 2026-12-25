import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey) {
  throw new Error('Falta STRIPE_SECRET_KEY.');
}

const stripe = new Stripe(stripeSecretKey);

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { data: subscription, error: subscriptionError } = await supabase
    .from('user_subscriptions')
    .select('provider, provider_customer_id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (subscriptionError) {
    return NextResponse.json(
      { error: 'No se pudo consultar tu suscripción.' },
      { status: 500 }
    );
  }

  if (
    subscription?.provider !== 'stripe' ||
    !subscription.provider_customer_id
  ) {
    return NextResponse.json(
      {
        error:
          'Todavía no tienes una suscripción de Stripe para gestionar.',
      },
      { status: 400 }
    );
  }

  const origin = new URL(request.url).origin;

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: subscription.provider_customer_id,
    return_url: `${origin}/cuenta`,
  });

  return NextResponse.json({ url: portalSession.url });
}