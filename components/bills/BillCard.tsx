'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Bill = {
  id: string;
  type: string;
  status: string;
  extracted_amount: number | null;
  extracted_period: string | null;
  extracted_data: {
    company?: string | null;
  } | null;
};

type BillComparison = {
  previousAmount: number;
  difference: number;
  percentage: number;
} | null;

const TYPE_LABELS: Record<string, string> = {
  electricity: 'Electricidad',
  water: 'Agua',
  phone: 'Teléfono',
  internet: 'Internet',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  processing: 'Procesando...',
  processed: 'Procesada ✅',
  done: 'Confirmada ✔️',
  error: 'Error ❌',
};

export default function BillCard({
  bill,
  comparison = null,
}: {
  bill: Bill;
  comparison?: BillComparison;
}) {
  const router = useRouter();

  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState(
    bill.extracted_amount?.toString() ?? ''
  );
  const [period, setPeriod] = useState(bill.extracted_period ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const company = bill.extracted_data?.company;
  const isIncrease = comparison && comparison.difference > 0;
  const isDecrease = comparison && comparison.difference < 0;

  const handleConfirm = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`/api/bills/${bill.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'confirm' }),
      });

      if (!response.ok) {
        throw new Error();
      }

      router.refresh();
    } catch {
      setError('No se pudo confirmar la factura.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!amount || Number(amount) < 0) {
      setError('Introduce un importe válido.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`/api/bills/${bill.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit',
          extracted_amount: Number(amount),
          extracted_period: period,
        }),
      });

      if (!response.ok) {
        throw new Error();
      }

      setEditing(false);
      router.refresh();
    } catch {
      setError('No se pudo guardar la factura.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      '¿Seguro que quieres eliminar esta factura? También se borrará su archivo y esta acción no se puede deshacer.'
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`/api/bills/${bill.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'No se pudo eliminar la factura.');
      }

      router.refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'No se pudo eliminar la factura.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-2 flex items-start justify-between gap-4">
        <div>
          <p className="font-medium text-gray-800">
            {TYPE_LABELS[bill.type] || bill.type}
          </p>

          <p className="text-sm text-gray-500">
            {STATUS_LABELS[bill.status] || bill.status}
          </p>

          {company && (
            <p className="mt-1 text-sm text-gray-600">
              Empresa: <span className="font-medium">{company}</span>
            </p>
          )}
        </div>

        {!editing && bill.extracted_amount !== null && (
          <p className="whitespace-nowrap text-xl font-bold text-[#0F3D2E]">
            {Number(bill.extracted_amount).toFixed(2)} €
          </p>
        )}
      </div>

      {editing ? (
        <div className="mt-3 flex flex-col gap-2">
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Importe"
            className="rounded-lg border px-3 py-2"
          />

          <input
            type="text"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            placeholder="Periodo"
            className="rounded-lg border px-3 py-2"
          />

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSaveEdit}
              disabled={loading}
              className="rounded-lg bg-[#0F3D2E] px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {loading ? 'Guardando...' : 'Guardar'}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditing(false);
                setError('');
                setAmount(bill.extracted_amount?.toString() ?? '');
                setPeriod(bill.extracted_period ?? '');
              }}
              className="text-sm text-gray-500"
            >
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <>
          {bill.extracted_period && (
            <p className="text-sm text-gray-600">
              Periodo: {bill.extracted_period}
            </p>
          )}

          {comparison && bill.status === 'done' && (
            <div
              className={`mt-3 rounded-lg px-3 py-2 text-sm ${
                isIncrease
                  ? 'bg-amber-50 text-amber-800'
                  : isDecrease
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-gray-50 text-gray-700'
              }`}
            >
              {isIncrease && (
                <>
                  ⚠️ Esta factura es{' '}
                  <strong>{comparison.difference.toFixed(2)} € mayor</strong>{' '}
                  que la anterior ({comparison.previousAmount.toFixed(2)} €).
                  {comparison.percentage > 0 && (
                    <> Ha subido un {comparison.percentage.toFixed(1)}%.</>
                  )}
                </>
              )}

              {isDecrease && (
                <>
                  ✅ Esta factura es{' '}
                  <strong>{Math.abs(comparison.difference).toFixed(2)} € menor</strong>{' '}
                  que la anterior ({comparison.previousAmount.toFixed(2)} €).
                  {comparison.percentage < 0 && (
                    <> Ha bajado un {Math.abs(comparison.percentage).toFixed(1)}%.</>
                  )}
                </>
              )}

              {!isIncrease && !isDecrease && (
                <>
                  ℹ️ Esta factura tiene el mismo importe que la anterior:{' '}
                  <strong>{comparison.previousAmount.toFixed(2)} €</strong>.
                </>
              )}
            </div>
          )}

          {bill.status === 'processed' && (
            <div className="mt-3 flex flex-wrap gap-3">
              <p className="flex-1 text-xs text-amber-600">
                ⚠️ Revisa que los datos extraídos sean correctos antes de
                confirmarlos.
              </p>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={loading}
                className="text-sm font-medium text-green-700 underline disabled:opacity-50"
              >
                {loading ? 'Guardando...' : '✅ Confirmar'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setEditing(true);
                  setError('');
                }}
                disabled={loading}
                className="text-sm font-medium text-gray-600 underline disabled:opacity-50"
              >
                ✏️ Editar
              </button>
            </div>
          )}

          <div className="mt-4 border-t pt-3">
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="text-sm font-medium text-red-600 underline hover:text-red-700 disabled:opacity-50"
            >
              {loading ? 'Eliminando...' : 'Eliminar factura'}
            </button>
          </div>

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </>
      )}
    </div>
  );
}