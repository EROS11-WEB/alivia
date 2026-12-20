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

export default function GoalCard({ goal }: { goal: Goal }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const progress = Math.min(
    100,
    Math.round((goal.current_amount / goal.target_amount) * 100)
  );

  const completed = goal.current_amount >= goal.target_amount;

  const handleAddMoney = async () => {
    if (!amount || Number(amount) <= 0) return;

    setLoading(true);
    await fetch(`/api/goals/${goal.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: Number(amount) }),
    });
    setAmount('');
    setAdding(false);
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="font-medium text-gray-800">{goal.title}</p>
          {goal.deadline && (
            <p className="text-xs text-gray-400">
              Fecha límite: {goal.deadline}
            </p>
          )}
        </div>
        <p className="text-sm font-bold text-[#0F3D2E]">
          {goal.current_amount} € / {goal.target_amount} €
        </p>
      </div>

      <div className="w-full bg-gray-100 rounded-full h-3 mb-3">
        <div
          className="bg-[#0F3D2E] h-3 rounded-full transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {completed ? (
        <p className="text-green-700 text-sm font-medium">
          🎉 ¡Objetivo conseguido!
        </p>
      ) : adding ? (
        <div className="flex gap-2">
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Importe a añadir"
            className="border rounded-lg px-3 py-1 text-sm flex-1"
          />
          <button
            onClick={handleAddMoney}
            disabled={loading}
            className="bg-[#0F3D2E] text-white rounded-lg px-3 py-1 text-sm"
          >
            Añadir
          </button>
          <button
            onClick={() => setAdding(false)}
            className="text-gray-500 text-sm"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="text-[#0F3D2E] text-sm underline"
        >
          + Añadir dinero ahorrado
        </button>
      )}
    </div>
  );
}