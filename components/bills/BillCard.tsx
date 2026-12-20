'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Bill = {
  id: string;
  type: string;
  status: string;
  extracted_amount: number | null;
  extracted_period: string | null;
};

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

export default function BillCard({ bill }: { bill: Bill }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState(bill.extracted_amount?.toString() ?? '');
  const [period, setPeriod] = useState(bill.extracted_period ?? '');
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    await fetch(`/api/bills/${bill.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'confirm' }),
    });
    setLoading(false);
    router.refresh();
  };

  const handleSaveEdit = async () => {
    setLoading(true);
    await fetch(`/api/bills/${bill.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'edit',
        extracted_amount: Number(amount),
        extracted_period: period,
      }),
    });
    setLoading(false);
    setEditing(false);
    router.refresh();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="font-medium text-gray-800">
            {TYPE_LABELS[bill.type] || bill.type}
          </p>
          <p className="text-sm text-gray-500">
            {STATUS_LABELS[bill.status] || bill.status}
          </p>
        </div>
        {!editing && bill.extracted_amount && (
          <p className="text-xl font-bold text-[#0F3D2E]">
            {bill.extracted_amount} €
          </p>
        )}
      </div>

      {editing ? (
        <div className="flex flex-col gap-2 mt-3">
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Importe"
            className="border rounded-lg px-3 py-2"
          />
          <input
            type="text"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="Periodo"
            className="border rounded-lg px-3 py-2"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSaveEdit}
              disabled={loading}
              className="bg-[#0F3D2E] text-white rounded-lg px-4 py-2 text-sm"
            >
              Guardar
            </button>
            <button
              onClick={() => setEditing(false)}
              className="text-gray-500 text-sm"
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

          {bill.status === 'processed' && (
            <div className="flex gap-3 mt-3">
              <p className="text-xs text-amber-600 flex-1">
                ⚠️ Revisa que los datos extraídos sean correctos antes de confiar en ellos.
              </p>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="text-green-700 text-sm font-medium underline"
              >
                ✅ Confirmar
              </button>
              <button
                onClick={() => setEditing(true)}
                className="text-gray-600 text-sm font-medium underline"
              >
                ✏️ Editar
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}