'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function DeleteAccountForm() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async (event: React.FormEvent) => {
    event.preventDefault();

    if (confirmation !== 'ELIMINAR') {
      setError('Debes escribir exactamente ELIMINAR para continuar.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/account/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ confirmation }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo eliminar la cuenta.');
      }

      const supabase = createClient();
      await supabase.auth.signOut();

      router.push('/login');
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo eliminar la cuenta.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <section className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="text-lg font-bold text-red-800">Zona de peligro</h2>

        <p className="mt-2 text-sm text-red-700">
          Puedes eliminar tu cuenta y todos tus datos de ALIVIA de forma
          permanente.
        </p>

        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setError('');
            setConfirmation('');
          }}
          className="mt-4 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
        >
          Eliminar mi cuenta
        </button>
      </section>
    );
  }

  return (
    <section className="mt-6 rounded-xl border border-red-300 bg-red-50 p-6">
      <h2 className="text-lg font-bold text-red-800">
        Eliminar cuenta permanentemente
      </h2>

      <p className="mt-3 text-sm leading-6 text-red-700">
        Esta acción eliminará tus gastos, ingresos, suscripciones, objetivos,
        oportunidades de ahorro, facturas y archivos privados. No se puede
        deshacer.
      </p>

      <p className="mt-3 text-sm font-medium text-red-800">
        Para continuar, escribe exactamente: <strong>ELIMINAR</strong>
      </p>

      <form onSubmit={handleDelete} className="mt-4">
        <input
          type="text"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          placeholder="Escribe ELIMINAR"
          autoComplete="off"
          className="w-full rounded-lg border border-red-300 bg-white px-3 py-2 text-sm outline-none focus:border-red-500"
        />

        {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={loading || confirmation !== 'ELIMINAR'}
            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? 'Eliminando cuenta...' : 'Eliminar definitivamente'}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setOpen(false);
              setConfirmation('');
              setError('');
            }}
            className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-white/60 disabled:opacity-50"
          >
            Cancelar
          </button>
        </div>
      </form>
    </section>
  );
}