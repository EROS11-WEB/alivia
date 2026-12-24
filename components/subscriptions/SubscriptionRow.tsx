'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type BillingCycle = 'monthly' | 'yearly' | 'weekly';

type Subscription = {
  id: string;
  name: string;
  category: string;
  billing_cycle: BillingCycle;
  amount: number;
  next_renewal_date: string;
  last_used_at: string | null;
};

const CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: 'Mensual',
  yearly: 'Anual',
  weekly: 'Semanal',
};

export default function SubscriptionRow({ sub }: { sub: Subscription }) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(sub.name);
  const [amount, setAmount] = useState(String(sub.amount));
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(
    sub.billing_cycle
  );
  const [category, setCategory] = useState(sub.category);
  const [nextRenewalDate, setNextRenewalDate] = useState(
    sub.next_renewal_date.slice(0, 10)
  );
  const [error, setError] = useState('');

  const diasSinUsar = sub.last_used_at
    ? Math.floor(
        (Date.now() - new Date(sub.last_used_at).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  const noUsada = diasSinUsar === null || diasSinUsar > 30;

  const requestUpdate = async (body: object) => {
    const response = await fetch(`/api/subscriptions/${sub.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error('No se pudo actualizar la suscripción.');
    }
  };

  const handleMarkUsed = async () => {
    try {
      setLoading(true);
      await requestUpdate({ action: 'mark_used' });
      router.refresh();
    } catch {
      window.alert('No se pudo actualizar la suscripción.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async () => {
    const confirmed = window.confirm(
      `¿Quieres cancelar "${sub.name}"? Dejará de contar como suscripción activa, pero no se borrará.`
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      await requestUpdate({ action: 'deactivate' });
      router.refresh();
    } catch {
      window.alert('No se pudo cancelar la suscripción.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `¿Eliminar definitivamente "${sub.name}"? Esta acción no se puede deshacer.`
    );

    if (!confirmed) return;

    try {
      setLoading(true);

      const response = await fetch(`/api/subscriptions/${sub.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('No se pudo eliminar la suscripción.');
      }

      router.refresh();
    } catch {
      window.alert('No se pudo eliminar la suscripción.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await requestUpdate({
        action: 'update',
        subscription: {
          name,
          amount: Number(amount),
          billing_cycle: billingCycle,
          category,
          next_renewal_date: nextRenewalDate,
        },
      });

      setEditing(false);
      router.refresh();
    } catch {
      setError('No se pudo guardar la suscripción.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <tr className="border-t">
        <td className="px-4 py-3">{sub.name}</td>
        <td className="px-4 py-3">{sub.category}</td>
        <td className="px-4 py-3">{CYCLE_LABELS[sub.billing_cycle]}</td>
        <td className="px-4 py-3">{Number(sub.amount).toFixed(2)} €</td>
        <td className="px-4 py-3">{sub.next_renewal_date}</td>

        <td className="px-4 py-3">
          {noUsada && (
            <span className="text-xs font-medium text-amber-600">
              ⚠️{' '}
              {diasSinUsar === null
                ? 'Sin usar'
                : `${diasSinUsar} días sin usar`}
            </span>
          )}
        </td>

        <td className="whitespace-nowrap px-4 py-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleMarkUsed}
              disabled={loading}
              className="text-sm text-[#0F3D2E] underline disabled:opacity-50"
            >
              Usado hoy
            </button>

            <button
              type="button"
              onClick={() => setEditing(true)}
              disabled={loading}
              className="text-sm text-[#0F3D2E] underline disabled:opacity-50"
            >
              Editar
            </button>

            <button
              type="button"
              onClick={handleDeactivate}
              disabled={loading}
              className="text-sm text-amber-700 underline disabled:opacity-50"
            >
              Cancelar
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
        </td>
      </tr>

      {editing && (
        <tr>
          <td colSpan={7} className="bg-gray-50 p-4">
            <form
              onSubmit={handleSave}
              className="grid gap-3 md:grid-cols-2"
            >
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nombre"
                required
                className="rounded-lg border bg-white px-3 py-2"
              />

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="Importe"
                required
                className="rounded-lg border bg-white px-3 py-2"
              />

              <select
                value={billingCycle}
                onChange={(event) =>
                  setBillingCycle(event.target.value as BillingCycle)
                }
                className="rounded-lg border bg-white px-3 py-2"
              >
                <option value="monthly">Mensual</option>
                <option value="yearly">Anual</option>
                <option value="weekly">Semanal</option>
              </select>

              <input
                type="text"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="Categoría"
                required
                className="rounded-lg border bg-white px-3 py-2"
              />

              <input
                type="date"
                value={nextRenewalDate}
                onChange={(event) => setNextRenewalDate(event.target.value)}
                required
                className="rounded-lg border bg-white px-3 py-2"
              />

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-lg bg-[#0F3D2E] px-4 py-2 text-sm text-white disabled:opacity-50"
                >
                  {loading ? 'Guardando...' : 'Guardar cambios'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setError('');
                  }}
                  className="text-sm text-gray-600 underline"
                >
                  Cancelar edición
                </button>
              </div>

              {error && (
                <p className="text-sm text-red-600 md:col-span-2">{error}</p>
              )}
            </form>
          </td>
        </tr>
      )}
    </>
  );
}