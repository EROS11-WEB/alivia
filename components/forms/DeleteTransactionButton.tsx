'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DeleteTransactionButton({
  transactionId,
}: {
  transactionId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      '¿Seguro que quieres eliminar este movimiento? Esta acción no se puede deshacer.'
    );

    if (!confirmed) return;

    setLoading(true);

    const response = await fetch(`/api/transactions/${transactionId}`, {
      method: 'DELETE',
    });

    setLoading(false);

    if (response.ok) {
      router.refresh();
      return;
    }

    window.alert('No se pudo eliminar el movimiento. Inténtalo de nuevo.');
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={loading}
      className="text-sm font-medium text-red-600 underline hover:text-red-700 disabled:opacity-50"
    >
      {loading ? 'Eliminando...' : 'Eliminar'}
    </button>
  );
}