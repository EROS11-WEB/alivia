import { createClient } from '@/lib/supabase/server';
import { explainSavingOpportunity } from '@/lib/ai/claude';

type Subscription = {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  billing_cycle: string;
  last_used_at: string | null;
};

export async function detectSavingsOpportunities(userId: string) {
  const supabase = await createClient();

  const { data: subscriptions } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true);

  const opportunities: {
    user_id: string;
    title: string;
    source: 'subscription';
    description: string;
    potential_saving: number;
  }[] = [];

  (subscriptions as Subscription[] | null)?.forEach((sub) => {
    const diasSinUsar = sub.last_used_at
      ? Math.floor(
          (Date.now() - new Date(sub.last_used_at).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : null;

    const noUsada = diasSinUsar === null || diasSinUsar > 30;

    if (noUsada) {
      const ahorroAnual =
        sub.billing_cycle === 'monthly'
          ? sub.amount * 12
          : sub.billing_cycle === 'weekly'
            ? sub.amount * 52
            : sub.amount;

      opportunities.push({
        user_id: userId,
        title: `Suscripción sin usar: ${sub.name}`,
        source: 'subscription',
        description: `No has usado ${sub.name} ${
          diasSinUsar === null ? 'nunca' : `en ${diasSinUsar} días`
        }. Cancelarla te ahorraría dinero.`,
        potential_saving: Math.round(ahorroAnual * 100) / 100,
      });
    }
  });

  for (const opp of opportunities) {
    // Buscamos por título sin filtrar por estado.
    // Así, si el usuario acepta o descarta una oportunidad,
    // no se vuelve a crear al recargar Inicio.
    const { data: existing } = await supabase
      .from('savings_opportunities')
      .select('id')
      .eq('user_id', userId)
      .eq('title', opp.title)
      .maybeSingle();

    if (!existing) {
      let aiExplanation = '';

      try {
        aiExplanation = await explainSavingOpportunity(
          opp.title,
          opp.description,
          opp.potential_saving
        );
      } catch {
        aiExplanation = '';
      }

      await supabase.from('savings_opportunities').insert({
        ...opp,
        ai_explanation: aiExplanation,
      });
    }
  }

  return opportunities;
}