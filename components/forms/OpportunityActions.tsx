'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function OpportunityActions({
  opportunityId,
}: {
  opportunityId: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<'accepted' | 'dismissed' | null>(
    null
  );

  const updateStatus = async (status: 'accepted' | 'dismissed') => {
    try {
      setLoading(status);

      const response = await fetch(`/api/opportunities/${opportunityId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error('No se pudo actualizar la oportunidad.');
      }

      router.refresh();
    } catch {
      window.alert('No se pudo actualizar la oportunidad. Inténtalo de nuevo.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => updateStatus('accepted')}
        disabled={loading !== null}
        className="rounded-lg bg-[#0F3D2E] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0a2d22] disabled:opacity-50"
      >
        {loading === 'accepted' ? 'Guardando...' : '✅ Revisar ahorro'}
      </button>

      <button
        type="button"
        onClick={() => updateStatus('dismissed')}
        disabled={loading !== null}
        className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
      >
        {loading === 'dismissed' ? 'Guardando...' : 'Descartar'}
      </button>
    </div>
  );
}