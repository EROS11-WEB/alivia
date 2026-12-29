import { createClient } from '@/lib/supabase/server';
import { detectSavingsOpportunities } from '@/lib/calculations/savingsDetector';
import OpportunityActions from '@/components/forms/OpportunityActions';

export default async function InicioPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user?.id)
    .single();

  const nombre = profile?.full_name || 'Usuario';

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { data: transactions } = await supabase
    .from('transactions')
    .select('type, amount')
    .eq('user_id', user?.id)
    .gte('date', startOfMonth.toISOString());

  const ingresos =
    transactions
      ?.filter((transaction) => transaction.type === 'income')
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0) ?? 0;

  const gastos =
    transactions
      ?.filter((transaction) => transaction.type === 'expense')
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0) ?? 0;

  const balance = ingresos - gastos;

  if (user) {
    await detectSavingsOpportunities(user.id);
  }

  const { data: opportunities } = await supabase
    .from('savings_opportunities')
    .select('*')
    .eq('user_id', user?.id)
    .eq('status', 'suggested')
    .order('created_at', { ascending: false });

  const { data: goals } = await supabase
    .from('savings_goals')
    .select('id, title, target_amount, current_amount, deadline, created_at')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false });

  const mainGoal = goals?.[0] ?? null;

  const { data: subscriptions } = await supabase
    .from('subscriptions')
    .select('amount, billing_cycle')
    .eq('user_id', user?.id)
    .eq('is_active', true);

  const monthlySubscriptionCost =
    subscriptions?.reduce((sum, subscription) => {
      const amount = Number(subscription.amount);

      if (subscription.billing_cycle === 'monthly') {
        return sum + amount;
      }

      if (subscription.billing_cycle === 'yearly') {
        return sum + amount / 12;
      }

      if (subscription.billing_cycle === 'weekly') {
        return sum + amount * 4.33;
      }

      return sum;
    }, 0) ?? 0;

  const goalProgress = mainGoal
    ? Math.min(
        100,
        Math.round(
          (Number(mainGoal.current_amount) / Number(mainGoal.target_amount)) *
            100
        )
      )
    : 0;

  const pendingOpportunities = opportunities?.length ?? 0;

  const goalOptions =
    goals?.map((goal) => ({
      id: goal.id,
      title: goal.title,
    })) ?? [];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#0F3D2E]">
        Hola, {nombre} 👋
      </h1>

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Ingresos este mes</p>
          <p className="text-2xl font-bold text-[#0F3D2E]">
            {ingresos.toFixed(2)} €
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Gastos este mes</p>
          <p className="text-2xl font-bold text-red-600">
            {gastos.toFixed(2)} €
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Balance</p>
          <p
            className={`text-2xl font-bold ${
              balance >= 0 ? 'text-[#0F3D2E]' : 'text-red-600'
            }`}
          >
            {balance.toFixed(2)} €
          </p>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-[#0F3D2E]">
          Tu resumen
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">🎯 Objetivo principal</p>

            {mainGoal ? (
              <>
                <p className="mt-2 truncate font-semibold text-[#0F3D2E]">
                  {mainGoal.title}
                </p>

                <p className="mt-1 text-sm text-gray-600">
                  {Number(mainGoal.current_amount).toFixed(2)} € de{' '}
                  {Number(mainGoal.target_amount).toFixed(2)} €
                </p>

                <div className="mt-4 h-2.5 w-full rounded-full bg-gray-100">
                  <div
                    className="h-2.5 rounded-full bg-[#0F3D2E] transition-all"
                    style={{ width: `${goalProgress}%` }}
                  />
                </div>

                <p className="mt-2 text-xs font-medium text-gray-500">
                  {goalProgress}% completado
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-gray-400">
                Todavía no tienes objetivos creados.
              </p>
            )}
          </article>

          <article className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              📺 Suscripciones activas
            </p>

            <p className="mt-2 text-2xl font-bold text-[#0F3D2E]">
              {monthlySubscriptionCost.toFixed(2)} €
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Coste mensual estimado de tus suscripciones.
            </p>
          </article>

          <article className="rounded-xl bg-white p-6 shadow-sm">
            <p className="text-sm text-gray-500">
              💡 Ahorros pendientes
            </p>

            <p className="mt-2 text-2xl font-bold text-[#0F3D2E]">
              {pendingOpportunities}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              {pendingOpportunities === 1
                ? 'Oportunidad pendiente de revisar.'
                : 'Oportunidades pendientes de revisar.'}
            </p>
          </article>
        </div>
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-[#0F3D2E]">
          💡 Oportunidades de ahorro
        </h2>

        {opportunities && opportunities.length > 0 ? (
          <div className="flex flex-col gap-3">
            {opportunities.map((opp) => (
              <div
                key={opp.id}
                className="flex flex-col justify-between gap-4 rounded-lg border p-4 md:flex-row md:items-center"
              >
                <div className="flex-1">
                  <p className="font-medium text-gray-800">{opp.title}</p>

                  <p className="text-sm text-gray-500">
                    {opp.ai_explanation || opp.description}
                  </p>

                  <OpportunityActions
                    opportunityId={opp.id}
                    potentialSaving={Number(opp.potential_saving)}
                    goals={goalOptions}
                  />
                </div>

                <p className="whitespace-nowrap font-bold text-[#0F3D2E]">
                  {Number(opp.potential_saving).toFixed(2)} €/año
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400">
            Todavía no tienes oportunidades de ahorro pendientes.
          </p>
        )}
      </section>
    </div>
  );
}