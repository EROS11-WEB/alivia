'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const EXPENSE_CATEGORIES = [
  'Comida',
  'Transporte',
  'Ocio',
  'Hogar',
  'Salud',
  'Compras',
  'Educación',
  'Suscripciones',
  'Otros',
];

const INCOME_CATEGORIES = [
  'Nómina',
  'Freelance',
  'Beca',
  'Regalo',
  'Venta',
  'Otros',
];

type Transaction = {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string | null;
  date: string;
};

export default function EditTransactionButton({
  transaction,
}: {
  transaction: Transaction;
}) {
  const router = useRouter();

  const [editing, setEditing] = useState(false);
  const [type, setType] = useState<'income' | 'expense'>(transaction.type);
  const [category, setCategory] = useState(transaction.category);
  const [amount, setAmount] = useState(String(transaction.amount));
  const [description, setDescription] = useState(transaction.description ?? '');
  const [date, setDate] = useState(transaction.date.slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories =
    type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const categoryOptions = categories.includes(category)
    ? categories
    : [category, ...categories];

  const handleTypeChange = (newType: 'income' | 'expense') => {
    setType(newType);
    setCategory(
      newType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]
    );
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();

    setLoading(true);
    setError('');

    const response = await fetch(`/api/transactions/${transaction.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type,
        category,
        amount: Number(amount),
        description,
        date,
      }),
    });

    if (!response.ok) {
      setError('No se pudo actualizar el movimiento.');
      setLoading(false);
      return;
    }

    setLoading(false);
    setEditing(false);
    router.refresh();
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="mr-3 text-sm font-medium text-[#0F3D2E] underline hover:text-[#0a2d22]"
      >
        Editar
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSave}
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#0F3D2E]">
            Editar movimiento
          </h2>

          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-gray-500 hover:text-gray-800"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <div className="grid gap-4">
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                checked={type === 'expense'}
                onChange={() => handleTypeChange('expense')}
              />
              Gasto
            </label>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                checked={type === 'income'}
                onChange={() => handleTypeChange('income')}
              />
              Ingreso
            </label>
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-lg border px-3 py-2"
          >
            {categoryOptions.map((categoryOption) => (
              <option key={categoryOption} value={categoryOption}>
                {categoryOption}
              </option>
            ))}
          </select>

          <input
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Importe"
            required
            className="rounded-lg border px-3 py-2"
          />

          <input
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Descripción (opcional)"
            className="rounded-lg border px-3 py-2"
          />

          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
            className="rounded-lg border px-3 py-2"
          />
        </div>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[#0F3D2E] px-4 py-2 text-sm text-white disabled:opacity-50"
          >
            {loading ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </div>
  );
}