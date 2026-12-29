import { createClient } from '@/lib/supabase/server';
import GoalForm from '@/components/forms/GoalForm';
import GoalCard from '@/components/goals/GoalCard';
import SavingsRecordForm from '@/components/forms/SavingsRecordForm';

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
    .select('id, title, linked_goal_id, planned_monthly_saving')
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

  const goalOptions =
    goals?.map((goal) => ({
      id: goal.id,
      title: goal.title,
    })) ?? [];

  const opportunityOptions =
    acceptedOpportunities?.map((opportunity) => ({
      id: opportunity.id,
      title: opportunity.title,
      linked_goal_id: opportunity.linked_goal_id,
      planned_monthly_saving: opportunity.planned_monthly_saving
        ? Number(opportunity.planned_monthly_saving)
        : null,
    })) ?? [];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#0F3D2E]">
        Mis Objetivos
      </h1>

      <GoalForm />

      <SavingsRecordForm
        goals={goalOptions}
        opportunities={opportunityOptions}
      />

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
          <p className="text-center text-sm text-gray-400">
            Todavía no tienes objetivos de ahorro. ¡Crea el primero!
          </p>
        )}
      </div>
    </div>
  );
}