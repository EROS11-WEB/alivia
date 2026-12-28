import { createClient } from '@/lib/supabase/server';
import TransactionForm from '@/components/forms/TransactionForm';
import TransactionFilters from '@/components/forms/TransactionFilters';
import DeleteTransactionButton from '@/components/forms/DeleteTransactionButton';
import EditTransactionButton from '@/components/forms/EditTransactionButton';
import ExpensesByCategoryChart from '@/components/charts/ExpensesByCategoryChart';
import MonthlyEvolutionChart from '@/components/charts/MonthlyEvolutionChart';

type GastosPageProps = {
  searchParams: Promise<{
    search?: string;
    type?: string;
    category?: string;
  }>;
};

export default async function GastosPage({
  searchParams,
}: GastosPageProps) {
  const params = await searchParams;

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

  const allTransactions = transactions ?? [];

  const categories = Array.from(
    new Set(
      allTransactions
        .map((transaction) => transaction.category)
        .filter(Boolean)
    )
  ).sort();

  const search = params.search?.toLowerCase().trim() ?? '';

  const typeFilter =
    params.type === 'income' || params.type === 'expense'
      ? params.type
      : '';

  const categoryFilter = params.category ?? '';

  const filteredTransactions = allTransactions.filter((transaction) => {
    const matchesSearch =
      !search ||
      transaction.description?.toLowerCase().includes(search) ||
      transaction.category.toLowerCase().includes(search);

    const matchesType = !typeFilter || transaction.type === typeFilter;

    const matchesCategory =
      !categoryFilter || transaction.category === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  const ingresos =
    allTransactions
      .filter((transaction) => transaction.type === 'income')
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0) || 0;

  const gastos =
    allTransactions
      .filter((transaction) => transaction.type === 'expense')
      .reduce((sum, transaction) => sum + Number(transaction.amount), 0) || 0;

  const balance = ingresos - gastos;

  const gastosPorCategoria = new Map<string, number>();

  filteredTransactions
    .filter((transaction) => transaction.type === 'expense')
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

  const evolutionByDate = new Map<
    string,
    {
      ingresos: number;
      gastos: number;
    }
  >();

  allTransactions.forEach((transaction) => {
    const date = new Date(transaction.date);
    const day = String(date.getDate()).padStart(2, '0');

    const current = evolutionByDate.get(day) ?? {
      ingresos: 0,
      gastos: 0,
    };

    if (transaction.type === 'income') {
      current.ingresos += Number(transaction.amount);
    } else {
      current.gastos += Number(transaction.amount);
    }

    evolutionByDate.set(day, current);
  });

  const monthlyEvolution = Array.from(evolutionByDate.entries())
    .map(([date, values]) => ({
      date,
      ingresos: Number(values.ingresos.toFixed(2)),
      gastos: Number(values.gastos.toFixed(2)),
    }))
    .sort((a, b) => Number(a.date) - Number(b.date));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#0F3D2E]">
        Mis Gastos
      </h1>

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="mb-1 text-sm text-gray-500">Ingresos este mes</p>
          <p className="text-2xl font-bold text-green-600">
            {ingresos.toFixed(2)} €
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="mb-1 text-sm text-gray-500">Gastos este mes</p>
          <p className="text-2xl font-bold text-red-600">
            {gastos.toFixed(2)} €
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="mb-1 text-sm text-gray-500">Balance este mes</p>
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
            Evolución del mes
          </h2>
          <p className="text-sm text-gray-500">
            Ingresos y gastos registrados por día durante este mes.
          </p>
        </div>

        <MonthlyEvolutionChart data={monthlyEvolution} />
      </section>

      <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-2">
          <h2 className="text-lg font-bold text-[#0F3D2E]">
            Gastos por categoría
          </h2>
          <p className="text-sm text-gray-500">
            El gráfico cambia según los filtros aplicados.
          </p>
        </div>

        <ExpensesByCategoryChart data={categoryExpenses} />
      </section>

      <TransactionForm />

      <TransactionFilters categories={categories} />

      <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
        {filteredTransactions.length === 0 ? (
          <p className="p-6 text-center text-gray-500">
            No hay movimientos que coincidan con los filtros seleccionados.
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
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="border-t">
                  <td className="p-4">
                    {new Date(transaction.date).toLocaleDateString('es-ES')}
                  </td>

                  <td className="p-4">{transaction.category}</td>

                  <td className="p-4">{transaction.description || '-'}</td>

                  <td
                    className={`p-4 text-right font-medium ${
                      transaction.type === 'income'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}
                    {Number(transaction.amount).toFixed(2)} €
                  </td>

                  <td className="whitespace-nowrap p-4 text-right">
                    <EditTransactionButton
                      transaction={{
                        id: transaction.id,
                        type: transaction.type,
                        category: transaction.category,
                        amount: Number(transaction.amount),
                        description: transaction.description,
                        date: transaction.date,
                      }}
                    />

                    <DeleteTransactionButton
                      transactionId={transaction.id}
                    />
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