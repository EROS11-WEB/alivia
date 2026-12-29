'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Goal = {
  id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
};

export default function GoalCard({
  goal,
  plannedMonthlySaving = 0,
}: {
  goal: Goal;
  plannedMonthlySaving?: number;
}) {
  const router = useRouter();

  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState(goal.title);
  const [targetAmount, setTargetAmount] = useState(
    String(goal.target_amount)
  );
  const [deadline, setDeadline] = useState(
    goal.deadline ? goal.deadline.slice(0, 10) : ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const progress = Math.min(
    100,
    Math.round((Number(goal.current_amount) / Number(goal.target_amount)) * 100)
  );

  const completed = Number(goal.current_amount) >= Number(goal.target_amount);

  const handleAddMoney = async () => {
    if (!amount || Number(amount) <= 0) {
      setError('Introduce un importe válido.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`/api/goals/${goal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_money',
          amount: Number(amount),
        }),
      });

      if (!response.ok) {
        throw new Error('No se pudo añadir el dinero.');
      }

      setAmount('');
      setAdding(false);
      router.refresh();
    } catch {
      setError('No se pudo añadir el dinero ahorrado.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!title.trim() || !targetAmount || Number(targetAmount) <= 0) {
      setError('Completa un título y un importe objetivo válido.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`/api/goals/${goal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          goal: {
            title: title.trim(),
            target_amount: Number(targetAmount),
            deadline: deadline || null,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('No se pudo editar el objetivo.');
      }

      setEditing(false);
      router.refresh();
    } catch {
      setError('No se pudo guardar el objetivo.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `¿Eliminar definitivamente el objetivo "${goal.title}"? Esta acción no se puede deshacer.`
    );

    if (!confirmed) return;

    try {
      setLoading(true);

      const response = await fetch(`/api/goals/${goal.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('No se pudo eliminar el objetivo.');
      }

      router.refresh();
    } catch {
      window.alert('No se pudo eliminar el objetivo. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-2 flex items-start justify-between gap-4">
        <div>
          <p className="font-medium text-gray-800">{goal.title}</p>

          {goal.deadline && (
            <p className="text-xs text-gray-400">
              Fecha límite: {goal.deadline}
            </p>
          )}
        </div>

        <p className="whitespace-nowrap text-sm font-bold text-[#0F3D2E]">
          {Number(goal.current_amount).toFixed(2)} € /{' '}
          {Number(goal.target_amount).toFixed(2)} €
        </p>
      </div>

      <div className="mb-2 h-3 w-full rounded-full bg-gray-100">
        <div
          className="h-3 rounded-full bg-[#0F3D2E] transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="mb-3 text-xs text-gray-500">{progress}% completado</p>

      {plannedMonthlySaving > 0 && (
        <p className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          🎯 Ahorro planificado:{' '}
          <strong>{plannedMonthlySaving.toFixed(2)} €/mes</strong>
        </p>
      )}

      {completed && (
        <p className="mb-3 text-sm font-medium text-green-700">
          🎉 ¡Objetivo conseguido!
        </p>
      )}

      {editing ? (
        <form onSubmit={handleSaveEdit} className="mt-4 flex flex-col gap-3">
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Título del objetivo"
            required
            className="rounded-lg border px-3 py-2 text-sm"
          />

          <input
            type="number"
            min="0.01"
            step="0.01"
            value={targetAmount}
            onChange={(event) => setTargetAmount(event.target.value)}
            placeholder="Importe objetivo"
            required
            className="rounded-lg border px-3 py-2 text-sm"
          />

          <input
            type="date"
            value={deadline}
            onChange={(event) => setDeadline(event.target.value)}
            className="rounded-lg border px-3 py-2 text-sm"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[#0F3D2E] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar cambios'}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setError('');
                setTitle(goal.title);
                setTargetAmount(String(goal.target_amount));
                setDeadline(goal.deadline ? goal.deadline.slice(0, 10) : '');
              }}
              className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : adding ? (
        <div className="mt-4">
          <div className="flex flex-wrap gap-2">
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Importe a añadir"
              className="flex-1 rounded-lg border px-3 py-2 text-sm"
            />

            <button
              type="button"
              onClick={handleAddMoney}
              disabled={loading}
              className="rounded-lg bg-[#0F3D2E] px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Añadir'}
            </button>

            <button
              type="button"
              onClick={() => {
                setAdding(false);
                setError('');
                setAmount('');
              }}
              className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
            >
              Cancelar
            </button>
          </div>

          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap gap-3">
          {!completed && (
            <button
              type="button"
              onClick={() => {
                setAdding(true);
                setError('');
              }}
              className="text-sm text-[#0F3D2E] underline"
            >
              + Añadir dinero ahorrado
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setEditing(true);
              setError('');
            }}
            disabled={loading}
            className="text-sm text-[#0F3D2E] underline disabled:opacity-50"
          >
            Editar
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="text-sm text-red-600 underline disabled:opacity-50"
          >
            Eliminar
          </button>
        </div>
      )}
    </div>
  );
}