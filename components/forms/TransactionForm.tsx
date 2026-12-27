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

export default function TransactionForm() {
  const router = useRouter();

  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories =
    type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleTypeChange = (newType: 'income' | 'expense') => {
    setType(newType);
    setCategory(
      newType === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]
    );
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    setLoading(true);
    setError('');

    const response = await fetch('/api/transactions', {
      method: 'POST',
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
      setError('No se pudo guardar el movimiento.');
      setLoading(false);
      return;
    }

    setAmount('');
    setDescription('');
    setDate('');
    setLoading(false);
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 grid gap-4 rounded-xl bg-white p-6 shadow-sm md:grid-cols-2"
    >
      <div className="flex items-center gap-4 md:col-span-2">
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="radio"
            name="transaction-type"
            checked={type === 'expense'}
            onChange={() => handleTypeChange('expense')}
          />
          Gasto
        </label>

        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="radio"
            name="transaction-type"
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
        {categories.map((categoryOption) => (
          <option key={categoryOption} value={categoryOption}>
            {categoryOption}
          </option>
        ))}
      </select>

      <input
        type="number"
        step="0.01"
        min="0.01"
        placeholder="Importe"
        value={amount}
        onChange={(event) => setAmount(event.target.value)}
        required
        className="rounded-lg border px-3 py-2"
      />

      <input
        type="text"
        placeholder="Descripción (opcional)"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        className="rounded-lg border px-3 py-2"
      />

      <input
        type="date"
        value={date}
        onChange={(event) => setDate(event.target.value)}
        required
        className="rounded-lg border px-3 py-2"
      />

      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-[#0F3D2E] px-4 py-2 text-white md:col-span-2"
      >
        {loading ? 'Guardando...' : 'Guardar movimiento'}
      </button>

      {error && (
        <p className="text-sm text-red-500 md:col-span-2">{error}</p>
      )}
    </form>
  );
}