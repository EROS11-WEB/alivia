'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SubscriptionForm() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly' | 'weekly'>('monthly');
  const [category, setCategory] = useState('');
  const [nextRenewalDate, setNextRenewalDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        amount: Number(amount),
        billing_cycle: billingCycle,
        category,
        next_renewal_date: nextRenewalDate,
      }),
    });

    if (!res.ok) {
      setError('No se pudo guardar la suscripción.');
      setLoading(false);
      return;
    }

    setName('');
    setAmount('');
    setCategory('');
    setNextRenewalDate('');
    setLoading(false);
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl shadow-sm mb-8 grid grid-cols-2 gap-4"
    >
      <input
        type="text"
        placeholder="Nombre (ej. Netflix)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        className="border rounded-lg px-3 py-2"
      />

      <input
        type="number"
        step="0.01"
        placeholder="Importe"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
        className="border rounded-lg px-3 py-2"
      />

      <select
        value={billingCycle}
        onChange={(e) =>
          setBillingCycle(e.target.value as 'monthly' | 'yearly' | 'weekly')
        }
        className="border rounded-lg px-3 py-2"
      >
        <option value="monthly">Mensual</option>
        <option value="yearly">Anual</option>
        <option value="weekly">Semanal</option>
      </select>

      <input
        type="text"
        placeholder="Categoría (ej. Streaming)"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        required
        className="border rounded-lg px-3 py-2"
      />

      <input
        type="date"
        value={nextRenewalDate}
        onChange={(e) => setNextRenewalDate(e.target.value)}
        required
        className="border rounded-lg px-3 py-2"
      />

      <button
        type="submit"
        disabled={loading}
        className="bg-[#0F3D2E] text-white rounded-lg px-4 py-2 col-span-2"
      >
        {loading ? 'Guardando...' : 'Añadir suscripción'}
      </button>

      {error && <p className="text-red-500 text-sm col-span-2">{error}</p>}
    </form>
  );
}