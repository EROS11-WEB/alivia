'use client';

import { useState } from 'react';

type Plan = 'monthly' | 'quarterly' | 'yearly';

export default function CheckoutButton({
  plan,
  label,
}: {
  plan: Plan;
  label: string;
}) {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    try {
      setLoading(true);

      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plan }),
      });

      const data = await response.json();

      if (!response.ok || !data.url) {
        throw new Error(data.error || 'No se pudo iniciar el pago.');
      }

      window.location.href = data.url;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar el pago. Inténtalo de nuevo.';

      window.alert(message);
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCheckout}
      disabled={loading}
      className="mt-6 w-full rounded-lg bg-[#0F3D2E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0a2d22] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {loading ? 'Abriendo pago seguro...' : label}
    </button>
  );
}