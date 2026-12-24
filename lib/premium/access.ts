import { createClient } from '@/lib/supabase/server';

export type PremiumAccess = {
  hasPremiumAccess: boolean;
  isTrialing: boolean;
  plan: 'free' | 'monthly' | 'quarterly' | 'yearly';
  status: 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired';
  trialEndsAt: string | null;
  currentPeriodEndsAt: string | null;
};

export async function getPremiumAccess(
  userId: string
): Promise<PremiumAccess> {
  const supabase = await createClient();

  const { data: subscription } = await supabase
    .from('user_subscriptions')
    .select(
      'plan, status, trial_ends_at, current_period_ends_at'
    )
    .eq('user_id', userId)
    .maybeSingle();

  const fallback: PremiumAccess = {
    hasPremiumAccess: false,
    isTrialing: false,
    plan: 'free',
    status: 'expired',
    trialEndsAt: null,
    currentPeriodEndsAt: null,
  };

  if (!subscription) {
    return fallback;
  }

  const now = new Date();

  const trialEndsAt = subscription.trial_ends_at
    ? new Date(subscription.trial_ends_at)
    : null;

  const currentPeriodEndsAt = subscription.current_period_ends_at
    ? new Date(subscription.current_period_ends_at)
    : null;

  const hasActiveTrial =
    subscription.status === 'trialing' &&
    trialEndsAt !== null &&
    trialEndsAt > now;

  const hasActiveSubscription =
    subscription.status === 'active' &&
    currentPeriodEndsAt !== null &&
    currentPeriodEndsAt > now;

  return {
    hasPremiumAccess: hasActiveTrial || hasActiveSubscription,
    isTrialing: hasActiveTrial,
    plan: subscription.plan,
    status: subscription.status,
    trialEndsAt: subscription.trial_ends_at,
    currentPeriodEndsAt: subscription.current_period_ends_at,
  };
}