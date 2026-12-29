'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Goal = {
  id: string;
  title: string;
};

type Opportunity = {
  id: string;
  title: string;
  linked_goal_id: string | null;
  planned_monthly_saving: number | null;
};

export default function SavingsRecordForm({
  goals,
  opportunities,
}: {
  goals: Goal[];
  opportunities: Opportunity[];
}) {
  const router = useRouter();

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [goalId, setGoalId] = useState(goals[0]?.id ?? '');
  const [opportunityId, setOpportunityId] = useState('');
  const [savedAt, setSavedAt] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleOpportunityChange = (newOpportunityId: string) => {
    setOpportunityId(newOpportunityId);

    const selectedOpportunity = opportunities.find(
      (opportunity) => opportunity.id === newOpportunityId
    );

    if (selectedOpportunity?.linked_goal_id) {
      setGoalId(selectedOpportunity.linked_goal_id);
    }

    if (selectedOpportunity?.planned_monthly_saving) {
      setAmount(String(selectedOpportunity.planned_monthly_saving));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!goalId) {
      setError('Selecciona un objetivo para registrar el ahorro.');
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setError('Introduce un importe válido.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/savings-records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Number(amount),
          description: description.trim() || undefined,
          opportunity_id: opportunityId || undefined,
          goal_id: goalId,
          saved_at: savedAt,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'No se pudo registrar el ahorro conseguido.'
        );
      }

      setAmount('');
      setDescription('');
      setOpportunityId('');
      setSavedAt(new Date().toISOString().slice(0, 10));

      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo registrar el ahorro conseguido.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 rounded-xl bg-white p-6 shadow-sm"
    >
      <div className="mb-4">
        <h2 className="text-lg font-bold text-[#0F3D2E]">
          💰 Registrar ahorro conseguido
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Registra solo dinero que hayas ahorrado realmente. Se añadirá al
          progreso del objetivo seleccionado.
        </p>
      </div>

      {goals.length === 0 ? (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Crea primero un objetivo de ahorro para poder registrar dinero
          conseguido.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <select
            value={goalId}
            onChange={(event) => setGoalId(event.target.value)}
            className="rounded-lg border px-3 py-2"
            required
          >
            <option value="">Selecciona un objetivo</option>

            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.title}
              </option>
            ))}
          </select>

          <select
            value={opportunityId}
            onChange={(event) => handleOpportunityChange(event.target.value)}
            className="rounded-lg border px-3 py-2"
          >
            <option value="">Sin oportunidad vinculada</option>

            {opportunities.map((opportunity) => (
              <option key={opportunity.id} value={opportunity.id}>
                {opportunity.title}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Importe realmente ahorrado"
            required
            className="rounded-lg border px-3 py-2"
          />

          <input
            type="date"
            value={savedAt}
            onChange={(event) => setSavedAt(event.target.value)}
            required
            className="rounded-lg border px-3 py-2"
          />

          <input
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Descripción opcional"
            className="rounded-lg border px-3 py-2 md:col-span-2"
          />

          {error && (
            <p className="text-sm text-red-600 md:col-span-2">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[#0F3D2E] px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 md:col-span-2"
          >
            {loading ? 'Registrando ahorro...' : 'Registrar ahorro conseguido'}
          </button>
        </div>
      )}
    </form>
  );
}