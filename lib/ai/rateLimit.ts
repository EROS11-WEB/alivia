import { createClient } from '@/lib/supabase/server';
import { getPremiumAccess } from '@/lib/premium/access';

const FREE_DAILY_AI_LIMIT = 5;
const PREMIUM_DAILY_AI_LIMIT = 10;

export async function registerAiUsage(
  userId: string,
  endpoint: string
): Promise<{
  allowed: boolean;
  remaining: number;
  dailyLimit: number;
}> {
  const supabase = await createClient();

  const premiumAccess = await getPremiumAccess(userId);

  const dailyLimit = premiumAccess.hasPremiumAccess
    ? PREMIUM_DAILY_AI_LIMIT
    : FREE_DAILY_AI_LIMIT;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const { count, error: countError } = await supabase
    .from('ai_usage_events')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('endpoint', endpoint)
    .gte('created_at', startOfDay.toISOString());

  if (countError) {
    return {
      allowed: false,
      remaining: 0,
      dailyLimit,
    };
  }

  const usedToday = count ?? 0;

  if (usedToday >= dailyLimit) {
    return {
      allowed: false,
      remaining: 0,
      dailyLimit,
    };
  }

  const { error: insertError } = await supabase
    .from('ai_usage_events')
    .insert({
      user_id: userId,
      endpoint,
    });

  if (insertError) {
    return {
      allowed: false,
      remaining: 0,
      dailyLimit,
    };
  }

  return {
    allowed: true,
    remaining: dailyLimit - usedToday - 1,
    dailyLimit,
  };
}