'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Goal = {
  id: string;
  title: string;
};

export default function OpportunityActions({
  opportunityId,
  potentialSaving,
  goals,
}: {
  opportunityId: string;
  potentialSaving: number;
  goals: Goal[];
}) {
  const router = useRouter();

  const monthlySaving = Number((potentialSaving / 12).toFixed(2));

  const [loading, setLoading] = useState<'accepted' | 'dismissed' | null>(
    null
  );
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [selectedGoalId, setSelectedGoalId] = useState(goals[0]?.id ?? '');
  const [error, setError] = useState('');

  const updateStatus = async (
    status: 'accepted' | 'dismissed',
    extraData?: {
      linked_goal_id: string;
      planned_monthly_saving: number;
    }
  ) => {
    try {
      setLoading(status);
      setError('');

      const response = await fetch(`/api/opportunities/${opportunityId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status,
          ...extraData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'No se pudo actualizar la oportunidad.'
        );
      }

      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo actualizar la oportunidad.'
      );
    } finally {
      setLoading(null);
    }
  };

  const handleAccept = async () => {
    if (!selectedGoalId) {
      setError(
        'Crea primero un objetivo de ahorro para poder vincular esta oportunidad.'
      );
      return;
    }

    await updateStatus('accepted', {
      linked_goal_id: selectedGoalId,
      planned_monthly_saving: monthlySaving,
    });
  };

  const handleDismiss = async () => {
    await updateStatus('dismissed');
  };

  if (showGoalForm) {
    return (
      <div className="mt-3 rounded-lg border border-[#0F3D2E]/20 bg-emerald-50 p-3">
        <p className="text-sm font-medium text-[#0F3D2E]">
          ¿A qué objetivo quieres destinar este ahorro?
        </p>

        <p className="mt-1 text-xs text-gray-600">
          Planificarás {monthlySaving.toFixed(2)} € al mes. Este importe no se
          añadirá automáticamente a tu objetivo.
        </p>

        {goals.length > 0 ? (
          <select
            value={selectedGoalId}
            onChange={(event) => setSelectedGoalId(event.target.value)}
            className="mt-3 w-full rounded-lg border bg-white px-3 py-2 text-sm"
          >
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.title}
              </option>
            ))}
          </select>
        ) : (
          <p className="mt-3 text-sm text-amber-700">
            No tienes objetivos creados todavía.
          </p>
        )}

        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleAccept}
            disabled={loading !== null || goals.length === 0}
            className="rounded-lg bg-[#0F3D2E] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {loading === 'accepted'
              ? 'Guardando...'
              : `Planificar ${monthlySaving.toFixed(2)} €/mes`}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowGoalForm(false);
              setError('');
            }}
            disabled={loading !== null}
            className="rounded-lg border border-gray-300 px-3 py-2 text-xs text-gray-600 disabled:opacity-50"
          >
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => {
          setShowGoalForm(true);
          setError('');
        }}
        disabled={loading !== null}
        className="rounded-lg bg-[#0F3D2E] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0a2d22] disabled:opacity-50"
      >
        🎯 Destinar a un objetivo
      </button>

      <button
        type="button"
        onClick={handleDismiss}
        disabled={loading !== null}
        className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
      >
        {loading === 'dismissed' ? 'Guardando...' : 'Descartar'}
      </button>

      {error && <p className="w-full text-sm text-red-600">{error}</p>}
    </div>
  );
}