'use client';

import { useState } from 'react';

export default function ManagePlanButton() {
  const [loading, setLoading] = useState(false);

  const handleManagePlan = async () => {
    try {
      setLoading(true);

      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok || !data.url) {
        throw new Error(
          data.error || 'No se pudo abrir la gestión de tu plan.'
        );
      }

      window.location.href = data.url;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No se pudo abrir la gestión de tu plan.';

      window.alert(message);
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleManagePlan}
      disabled={loading}
      className="mt-4 rounded-lg bg-[#0F3D2E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0a2d22] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? 'Abriendo gestión segura...' : 'Gestionar mi plan'}
    </button>
  );
}