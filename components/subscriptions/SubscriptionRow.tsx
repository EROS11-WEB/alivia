'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Subscription = {
  id: string;
  name: string;
  category: string;
  billing_cycle: string;
  amount: number;
  next_renewal_date: string;
  last_used_at: string | null;
};

export default function SubscriptionRow({ sub }: { sub: Subscription }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const diasSinUsar = sub.last_used_at
    ? Math.floor(
        (Date.now() - new Date(sub.last_used_at).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  const noUsada = diasSinUsar === null || diasSinUsar > 30;

  const handleMarcarUsado = async () => {
    setLoading(true);
    await fetch(`/api/subscriptions/${sub.id}`, { method: 'PATCH' });
    setLoading(false);
    router.refresh();
  };

  return (
    <tr className="border-t">
      <td className="px-4 py-3">{sub.name}</td>
      <td className="px-4 py-3">{sub.category}</td>
      <td className="px-4 py-3">{sub.billing_cycle}</td>
      <td className="px-4 py-3">{sub.amount} €</td>
      <td className="px-4 py-3">{sub.next_renewal_date}</td>
      <td className="px-4 py-3">
        {noUsada && (
          <span className="text-amber-600 text-xs font-medium">
            ⚠️ {diasSinUsar === null ? 'Sin usar' : `${diasSinUsar} días sin usar`}
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        <button
          onClick={handleMarcarUsado}
          disabled={loading}
          className="text-[#0F3D2E] text-sm underline"
        >
          {loading ? 'Guardando...' : 'Marcar como usado hoy'}
        </button>
      </td>
    </tr>
  );
}