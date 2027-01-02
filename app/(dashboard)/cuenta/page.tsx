import { createClient } from '@/lib/supabase/server';
import { getPremiumAccess } from '@/lib/premium/access';
import ManagePlanButton from '@/components/premium/ManagePlanButton';
import DeleteAccountForm from '@/components/forms/DeleteAccountForm';

export default async function CuentaPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const premiumAccess = user
    ? await getPremiumAccess(user.id)
    : null;

  const { data: subscriptionData } = user
    ? await supabase
        .from('user_subscriptions')
        .select('provider, provider_customer_id')
        .eq('user_id', user.id)
        .maybeSingle()
    : { data: null };

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count: aiUsedToday } = user
    ? await supabase
        .from('ai_usage_events')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('endpoint', 'chat')
        .gte('created_at', startOfDay.toISOString())
    : { count: 0 };

  const { count: billsUsedThisMonth } = user
    ? await supabase
        .from('bills')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', startOfMonth.toISOString())
    : { count: 0 };

  const hasPremiumAccess = premiumAccess?.hasPremiumAccess ?? false;
  const isTrialing = premiumAccess?.isTrialing ?? false;

  const aiLimit = hasPremiumAccess ? 10 : 5;
  const billLimit = hasPremiumAccess ? 5 : 1;

  const trialDaysRemaining =
    isTrialing && premiumAccess?.trialEndsAt
      ? Math.max(
          0,
          Math.ceil(
            (new Date(premiumAccess.trialEndsAt).getTime() - Date.now()) /
              (1000 * 60 * 60 * 24)
          )
        )
      : 0;

  const planLabel =
    premiumAccess?.plan === 'monthly'
      ? 'Premium mensual'
      : premiumAccess?.plan === 'quarterly'
        ? 'Premium trimestral'
        : premiumAccess?.plan === 'yearly'
          ? 'Premium anual'
          : isTrialing
            ? 'Prueba gratuita Premium'
            : 'Plan gratuito';

  const statusLabel = isTrialing
    ? `Prueba activa · quedan ${trialDaysRemaining} días`
    : hasPremiumAccess
      ? 'Premium activo'
      : 'Acceso gratuito';

  const canManageStripePlan =
    subscriptionData?.provider === 'stripe' &&
    Boolean(subscriptionData.provider_customer_id);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-6 text-2xl font-bold text-[#0F3D2E]">
        Mi cuenta
      </h1>

      <section className="mb-6 rounded-2xl bg-[#0F3D2E] p-6 text-white">
        <p className="text-sm font-medium text-emerald-200">
          TU PLAN ACTUAL
        </p>

        <h2 className="mt-2 text-2xl font-bold">{planLabel}</h2>

        <p className="mt-2 text-sm text-white/80">{statusLabel}</p>

        {isTrialing && (
          <p className="mt-4 inline-flex rounded-lg bg-white/10 px-3 py-2 text-sm">
            🎁 Estás disfrutando de todas las funciones Premium durante tu
            prueba gratuita.
          </p>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Asistente IA hoy</p>

          <p className="mt-2 text-3xl font-bold text-[#0F3D2E]">
            {aiUsedToday ?? 0} <span className="text-lg">/ {aiLimit}</span>
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Consultas utilizadas hoy.
          </p>
        </article>

        <article className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Facturas este mes</p>

          <p className="mt-2 text-3xl font-bold text-[#0F3D2E]">
            {billsUsedThisMonth ?? 0}{' '}
            <span className="text-lg">/ {billLimit}</span>
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Facturas analizadas este mes.
          </p>
        </article>
      </section>

      <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-[#0F3D2E]">
          Límites de tu plan
        </h2>

        <div className="mt-4 grid gap-3 text-sm text-gray-700 md:grid-cols-2">
          <p>
            🤖 <strong>{aiLimit} consultas</strong> al día con el Asistente
            IA.
          </p>

          <p>
            📄{' '}
            <strong>
              {billLimit} factura{billLimit === 1 ? '' : 's'}
            </strong>{' '}
            analizada{billLimit === 1 ? '' : 's'} al mes.
          </p>
        </div>
      </section>

      <section className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6">
        <h2 className="text-lg font-bold text-[#0F3D2E]">
          Gestionar plan
        </h2>

        {canManageStripePlan ? (
          <>
            <p className="mt-2 text-sm text-gray-600">
              Gestiona de forma segura tu suscripción desde Stripe: método de
              pago, cambio de plan, facturas y cancelación.
            </p>

            <ManagePlanButton />
          </>
        ) : (
          <>
            <p className="mt-2 text-sm text-gray-600">
              Cuando elijas un plan con Stripe, podrás actualizar tu método de
              pago, cambiar de plan o cancelar desde aquí.
            </p>

            <a
              href="/premium"
              className="mt-4 inline-block rounded-lg bg-[#0F3D2E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0a2d22]"
            >
              Ver planes Premium
            </a>
          </>
        )}
      </section>

      <DeleteAccountForm />
    </div>
  );
}