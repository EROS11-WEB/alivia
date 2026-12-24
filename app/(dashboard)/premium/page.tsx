import { createClient } from '@/lib/supabase/server';
import { getPremiumAccess } from '@/lib/premium/access';

const plans = [
  {
    name: 'Mensual',
    price: '4,99 €',
    period: '/ mes',
    detail: 'Sin permanencia. Cancela cuando quieras.',
    savings: null,
  },
  {
    name: 'Trimestral',
    price: '12,99 €',
    period: '/ 3 meses',
    detail: 'Equivale a 4,33 € al mes.',
    savings: 'Ahorra un 13 % frente al mensual',
    featured: true,
  },
  {
    name: 'Anual',
    price: '46,99 €',
    period: '/ año',
    detail: 'Equivale a 3,92 € al mes.',
    savings: 'Ahorra un 21 % frente al mensual',
  },
];

export default async function PremiumPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const premiumAccess = user
    ? await getPremiumAccess(user.id)
    : null;

  const daysRemaining =
    premiumAccess?.trialEndsAt && premiumAccess.isTrialing
      ? Math.max(
          0,
          Math.ceil(
            (new Date(premiumAccess.trialEndsAt).getTime() - Date.now()) /
              (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  return (
    <div className="mx-auto max-w-6xl">
      <section className="mb-10 rounded-2xl bg-[#0F3D2E] px-6 py-10 text-white md:px-10">
        <p className="mb-3 text-sm font-semibold text-emerald-200">
          ALIVIA PREMIUM
        </p>

        <h1 className="max-w-2xl text-3xl font-bold md:text-4xl">
          Ahorra con más claridad, sin complicarte.
        </h1>

        <p className="mt-4 max-w-2xl text-white/80">
          Empieza con 1 mes gratis de ALIVIA Premium y descubre todas las
          herramientas para entender tus gastos y avanzar hacia tus objetivos.
        </p>

        {premiumAccess?.isTrialing && (
          <div className="mt-6 inline-flex rounded-xl bg-white/10 px-4 py-3 text-sm">
            🎁 Tu prueba gratuita está activa. Te quedan{' '}
            <strong className="ml-1">{daysRemaining} días</strong>.
          </div>
        )}

        {premiumAccess?.hasPremiumAccess &&
          !premiumAccess.isTrialing && (
            <div className="mt-6 inline-flex rounded-xl bg-white/10 px-4 py-3 text-sm">
              ✅ Tu plan Premium está activo.
            </div>
          )}
      </section>

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-[#0F3D2E]">
          Elige tu plan
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Todos los planes incluyen un mes de prueba gratuito. No hay cobros
          activos todavía.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`relative rounded-2xl border bg-white p-6 shadow-sm ${
                plan.featured
                  ? 'border-[#0F3D2E] ring-2 ring-[#0F3D2E]/10'
                  : 'border-gray-200'
              }`}
            >
              {plan.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#0F3D2E] px-3 py-1 text-xs font-semibold text-white">
                  Más elegido
                </span>
              )}

              <h3 className="text-xl font-bold text-[#0F3D2E]">
                {plan.name}
              </h3>

              <div className="mt-5 flex items-end gap-1">
                <span className="text-3xl font-bold text-gray-900">
                  {plan.price}
                </span>
                <span className="mb-1 text-sm text-gray-500">
                  {plan.period}
                </span>
              </div>

              <p className="mt-2 min-h-10 text-sm text-gray-500">
                {plan.detail}
              </p>

              {plan.savings ? (
                <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  {plan.savings}
                </p>
              ) : (
                <div className="mt-4 h-9" />
              )}

              <button
                type="button"
                disabled
                className="mt-6 w-full rounded-lg bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-400"
              >
                Próximamente
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-[#0F3D2E]">
          ¿Qué incluye Premium?
        </h2>

        <div className="mt-5 grid gap-4 text-sm text-gray-700 md:grid-cols-2">
          <p>✨ Más consultas diarias con el Asistente IA.</p>
          <p>📄 Más análisis de facturas al mes.</p>
          <p>💡 Oportunidades de ahorro avanzadas.</p>
          <p>🎯 Objetivos, gastos y suscripciones sin límites.</p>
        </div>

        <p className="mt-6 text-xs text-gray-500">
          Los precios son una propuesta inicial y se mostrarán de forma clara
          antes de activar cualquier pago. ALIVIA no es una entidad financiera
          ni garantiza ahorros.
        </p>
      </section>
    </div>
  );
}