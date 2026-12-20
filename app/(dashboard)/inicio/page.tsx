import { createClient } from '@/lib/supabase/server';
import { detectSavingsOpportunities } from '@/lib/calculations/savingsDetector';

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

  // Ejecutar detección de oportunidades de ahorro
  if (user) {
    await detectSavingsOpportunities(user.id);
  }

  const { data: opportunities } = await supabase
    .from('savings_opportunities')
    .select('*')
    .eq('user_id', user?.id)
    .eq('status', 'suggested')
    .order('created_at', { ascending: false });

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-6">
        Hola, {nombre} 👋
      </h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500 text-sm">Ingresos este mes</p>
          <p className="text-2xl font-bold text-[#0F3D2E]">0.00 €</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500 text-sm">Gastos este mes</p>
          <p className="text-2xl font-bold text-[#0F3D2E]">0.00 €</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500 text-sm">Balance</p>
          <p className="text-2xl font-bold text-[#0F3D2E]">0.00 €</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-[#0F3D2E] mb-4">
          💡 Oportunidades de ahorro
        </h2>

        {opportunities && opportunities.length > 0 ? (
          <div className="flex flex-col gap-3">
            {opportunities.map((opp) => (
              <div
                key={opp.id}
                className="border rounded-lg p-4 flex justify-between items-center"
              >
                                <div>
                  <p className="font-medium text-gray-800">{opp.title}</p>
                  <p className="text-sm text-gray-500">
                    {opp.ai_explanation || opp.description}
                  </p>
                </div>
                <p className="text-[#0F3D2E] font-bold">
                  {opp.potential_saving} €/año
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm">
            Todavía no tienes datos suficientes para detectar ahorro.
          </p>
        )}
      </div>
    </div>
  );
}