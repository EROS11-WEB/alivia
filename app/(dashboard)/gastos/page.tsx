import { createClient } from '@/lib/supabase/server';
import TransactionForm from '@/components/forms/TransactionForm';

export default async function GastosPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', user?.id)
    .gte('date', startOfMonth.toISOString())
    .order('date', { ascending: false });

  const ingresos =
    transactions
      ?.filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

  const gastos =
    transactions
      ?.filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

  const balance = ingresos - gastos;

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-6">Mis Gastos</h1>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500 text-sm mb-1">Ingresos</p>
          <p className="text-2xl font-bold text-green-600">
            {ingresos.toFixed(2)} €
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500 text-sm mb-1">Gastos</p>
          <p className="text-2xl font-bold text-red-600">
            {gastos.toFixed(2)} €
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <p className="text-gray-500 text-sm mb-1">Balance</p>
          <p className="text-2xl font-bold text-[#0F3D2E]">
            {balance.toFixed(2)} €
          </p>
        </div>
      </div>

      <TransactionForm />

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {!transactions || transactions.length === 0 ? (
          <p className="p-6 text-gray-500 text-center">
            Todavía no tienes movimientos este mes.
          </p>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-4 text-sm text-gray-500">Fecha</th>
                <th className="text-left p-4 text-sm text-gray-500">
                  Categoría
                </th>
                <th className="text-left p-4 text-sm text-gray-500">
                  Descripción
                </th>
                <th className="text-right p-4 text-sm text-gray-500">
                  Importe
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="p-4">
                    {new Date(t.date).toLocaleDateString('es-ES')}
                  </td>
                  <td className="p-4">{t.category}</td>
                  <td className="p-4">{t.description || '-'}</td>
                  <td
                    className={`p-4 text-right font-medium ${
                      t.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {t.type === 'income' ? '+' : '-'}
                    {Number(t.amount).toFixed(2)} €
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}