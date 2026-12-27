import { createClient } from '@/lib/supabase/server';
import TransactionForm from '@/components/forms/TransactionForm';
import DeleteTransactionButton from '@/components/forms/DeleteTransactionButton';
import EditTransactionButton from '@/components/forms/EditTransactionButton';
import ExpensesByCategoryChart from '@/components/charts/ExpensesByCategoryChart';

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

  const gastosPorCategoria = new Map<string, number>();

  transactions
    ?.filter((transaction) => transaction.type === 'expense')
    .forEach((transaction) => {
      const categoria = transaction.category || 'Sin categoría';

      gastosPorCategoria.set(
        categoria,
        (gastosPorCategoria.get(categoria) || 0) +
          Number(transaction.amount)
      );
    });

  const categoryExpenses = Array.from(gastosPorCategoria.entries())
    .map(([category, amount]) => ({
      category,
      amount,
    }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#0F3D2E]">
        Mis Gastos
      </h1>

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="mb-1 text-sm text-gray-500">Ingresos</p>
          <p className="text-2xl font-bold text-green-600">
            {ingresos.toFixed(2)} €
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="mb-1 text-sm text-gray-500">Gastos</p>
          <p className="text-2xl font-bold text-red-600">
            {gastos.toFixed(2)} €
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="mb-1 text-sm text-gray-500">Balance</p>
          <p
            className={`text-2xl font-bold ${
              balance >= 0 ? 'text-[#0F3D2E]' : 'text-red-600'
            }`}
          >
            {balance.toFixed(2)} €
          </p>
        </div>
      </div>

      <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-2">
          <h2 className="text-lg font-bold text-[#0F3D2E]">
            Gastos por categoría
          </h2>
          <p className="text-sm text-gray-500">
            Distribución de tus gastos registrados este mes.
          </p>
        </div>

        <ExpensesByCategoryChart data={categoryExpenses} />
      </section>

      <TransactionForm />

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        {!transactions || transactions.length === 0 ? (
          <p className="p-6 text-center text-gray-500">
            Todavía no tienes movimientos este mes.
          </p>
        ) : (
          <table className="min-w-[700px] w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4 text-left text-sm text-gray-500">Fecha</th>
                <th className="p-4 text-left text-sm text-gray-500">
                  Categoría
                </th>
                <th className="p-4 text-left text-sm text-gray-500">
                  Descripción
                </th>
                <th className="p-4 text-right text-sm text-gray-500">
                  Importe
                </th>
                <th className="p-4 text-right text-sm text-gray-500">
                  Acciones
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
                  <td className="whitespace-nowrap p-4 text-right">
                    <EditTransactionButton
                      transaction={{
                        id: t.id,
                        type: t.type,
                        category: t.category,
                        amount: Number(t.amount),
                        description: t.description,
                        date: t.date,
                      }}
                    />
                    <DeleteTransactionButton transactionId={t.id} />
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