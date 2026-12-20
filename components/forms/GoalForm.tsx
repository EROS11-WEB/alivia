'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function GoalForm() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        target_amount: Number(targetAmount),
        deadline: deadline || undefined,
      }),
    });

    if (!res.ok) {
      setError('No se pudo crear el objetivo.');
      setLoading(false);
      return;
    }

    setTitle('');
    setTargetAmount('');
    setDeadline('');
    setLoading(false);
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl shadow-sm mb-8 grid grid-cols-3 gap-4"
    >
      <input
        type="text"
        placeholder="Título (ej. Viaje a Japón)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        className="border rounded-lg px-3 py-2"
      />

      <input
        type="number"
        step="0.01"
        placeholder="Importe objetivo"
        value={targetAmount}
        onChange={(e) => setTargetAmount(e.target.value)}
        required
        className="border rounded-lg px-3 py-2"
      />

      <input
        type="date"
        value={deadline}
        onChange={(e) => setDeadline(e.target.value)}
        className="border rounded-lg px-3 py-2"
      />

      <button
        type="submit"
        disabled={loading}
        className="bg-[#0F3D2E] text-white rounded-lg px-4 py-2 col-span-3"
      >
        {loading ? 'Creando...' : 'Crear objetivo'}
      </button>

      {error && <p className="text-red-500 text-sm col-span-3">{error}</p>}
    </form>
  );
}