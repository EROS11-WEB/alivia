import { createClient } from '@/lib/supabase/server';

export default async function SuscripcionesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: subscriptions } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user?.id)
    .eq('is_active', true)
    .order('next_renewal_date', { ascending: true });

  const totalMensual =
    subscriptions?.reduce((sum, sub) => {
      if (sub.billing_cycle === 'monthly') return sum + sub.amount;
      if (sub.billing_cycle === 'yearly') return sum + sub.amount / 12;
      if (sub.billing_cycle === 'weekly') return sum + sub.amount * 4.33;
      return sum;
    }, 0) ?? 0;

  const totalAnual = totalMensual * 12;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-6">
        Mis Suscripciones
      </h1>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500 text-sm">Coste mensual</p>
          <p className="text-2xl font-bold text-[#0F3D2E]">
            {totalMensual.toFixed(2)} €
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500 text-sm">Coste anual</p>
          <p className="text-2xl font-bold text-[#0F3D2E]">
            {totalAnual.toFixed(2)} €
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-sm">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Categoría</th>
              <th className="px-4 py-3">Ciclo</th>
              <th className="px-4 py-3">Importe</th>
              <th className="px-4 py-3">Próximo pago</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions?.map((sub) => (
              <tr key={sub.id} className="border-t">
                <td className="px-4 py-3">{sub.name}</td>
                <td className="px-4 py-3">{sub.category}</td>
                <td className="px-4 py-3">{sub.billing_cycle}</td>
                <td className="px-4 py-3">{sub.amount} €</td>
                <td className="px-4 py-3">{sub.next_renewal_date}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {(!subscriptions || subscriptions.length === 0) && (
          <p className="text-gray-400 text-sm p-6 text-center">
            Todavía no tienes suscripciones registradas.
          </p>
        )}
      </div>
    </div>
  );
}