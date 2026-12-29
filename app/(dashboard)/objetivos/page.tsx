import { createClient } from '@/lib/supabase/server';
import GoalForm from '@/components/forms/GoalForm';
import GoalCard from '@/components/goals/GoalCard';

export default async function ObjetivosPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: goals } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false });

  const { data: acceptedOpportunities } = await supabase
    .from('savings_opportunities')
    .select('linked_goal_id, planned_monthly_saving')
    .eq('user_id', user?.id)
    .eq('status', 'accepted')
    .not('linked_goal_id', 'is', null);

  const plannedSavingByGoal = new Map<string, number>();

  acceptedOpportunities?.forEach((opportunity) => {
    if (!opportunity.linked_goal_id) return;

    const currentSaving =
      plannedSavingByGoal.get(opportunity.linked_goal_id) ?? 0;

    plannedSavingByGoal.set(
      opportunity.linked_goal_id,
      currentSaving + Number(opportunity.planned_monthly_saving ?? 0)
    );
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-6">
        Mis Objetivos
      </h1>

      <GoalForm />

      <div className="flex flex-col gap-4">
        {goals?.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            plannedMonthlySaving={
              plannedSavingByGoal.get(goal.id) ?? 0
            }
          />
        ))}

        {(!goals || goals.length === 0) && (
          <p className="text-gray-400 text-sm text-center">
            Todavía no tienes objetivos de ahorro. ¡Crea el primero!
          </p>
        )}
      </div>
    </div>
  );
}