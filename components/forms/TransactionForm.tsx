'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function TransactionForm() {
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type,
        category,
        amount: parseFloat(amount),
        description,
        date,
      }),
    });

    setLoading(false);

    if (!res.ok) {
      setError('No se pudo guardar el movimiento.');
      return;
    }

    setCategory('');
    setAmount('');
    setDescription('');
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl shadow-sm mb-8 flex flex-col gap-4"
    >
      <h2 className="text-lg font-semibold text-[#0F3D2E]">
        Añadir movimiento
      </h2>

      {error && <p className="text-red-600 text-sm">{error}</p>}

      <div className="flex gap-4">
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={type === 'expense'}
            onChange={() => setType('expense')}
          />
          Gasto
        </label>
        <label className="flex items-center gap-2">
          <input
            type="radio"
            checked={type === 'income'}
            onChange={() => setType('income')}
          />
          Ingreso
        </label>
      </div>

      <input
        type="text"
        placeholder="Categoría (ej. Comida, Transporte)"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        required
        className="border rounded-lg px-4 py-2"
      />

      <input
        type="number"
        step="0.01"
        placeholder="Importe (€)"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
        className="border rounded-lg px-4 py-2"
      />

      <input
        type="text"
        placeholder="Descripción (opcional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="border rounded-lg px-4 py-2"
      />

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
        className="border rounded-lg px-4 py-2"
      />

      <button
        type="submit"
        disabled={loading}
        className="bg-[#0F3D2E] text-white px-4 py-2 rounded-lg hover:opacity-90 transition-colors"
      >
        {loading ? 'Guardando...' : 'Guardar movimiento'}
      </button>
    </form>
  );
}