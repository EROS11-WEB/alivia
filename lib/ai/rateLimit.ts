import { createClient } from '@/lib/supabase/server';

const DAILY_AI_LIMIT = 20;

export async function registerAiUsage(
  userId: string,
  endpoint: string
): Promise<{ allowed: boolean; remaining: number }> {
  const supabase = await createClient();

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const { count, error: countError } = await supabase
    .from('ai_usage_events')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('endpoint', endpoint)
    .gte('created_at', startOfDay.toISOString());

  if (countError) {
    return { allowed: false, remaining: 0 };
  }

  const usedToday = count ?? 0;

  if (usedToday >= DAILY_AI_LIMIT) {
    return { allowed: false, remaining: 0 };
  }

  const { error: insertError } = await supabase
    .from('ai_usage_events')
    .insert({
      user_id: userId,
      endpoint,
    });

  if (insertError) {
    return { allowed: false, remaining: 0 };
  }

  return {
    allowed: true,
    remaining: DAILY_AI_LIMIT - usedToday - 1,
  };
}