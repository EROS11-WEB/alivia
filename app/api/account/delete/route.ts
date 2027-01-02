import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const deleteAccountSchema = z.object({
  confirmation: z.literal('ELIMINAR'),
});

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  const body = await request.json();
  const result = deleteAccountSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        error:
          'Para borrar la cuenta debes escribir exactamente ELIMINAR.',
      },
      { status: 400 }
    );
  }

  const admin = createAdminClient();

  // No permitimos borrar una cuenta si conserva una suscripción de Stripe activa.
  // Primero debe cancelarse desde Mi cuenta → Gestionar mi plan.
  const { data: paymentSubscription, error: paymentSubscriptionError } =
    await admin
      .from('user_subscriptions')
      .select('provider, status, provider_subscription_id')
      .eq('user_id', user.id)
      .maybeSingle();

  if (paymentSubscriptionError) {
    return NextResponse.json(
      { error: 'No se pudo comprobar el estado de tu suscripción.' },
      { status: 500 }
    );
  }

  const hasStripeSubscription =
    paymentSubscription?.provider === 'stripe' &&
    Boolean(paymentSubscription.provider_subscription_id);

  const hasActiveStripeSubscription =
    hasStripeSubscription &&
    ['trialing', 'active', 'past_due'].includes(
      paymentSubscription?.status ?? ''
    );

  if (hasActiveStripeSubscription) {
    return NextResponse.json(
      {
        error:
          'Antes de borrar tu cuenta debes cancelar tu plan desde Mi cuenta → Gestionar mi plan. Podrás borrar la cuenta cuando la suscripción ya no esté activa.',
      },
      { status: 409 }
    );
  }

  // 1. Borra archivos privados de facturas.
  const { data: files, error: filesError } = await admin.storage
    .from('bills')
    .list(user.id, { limit: 1000 });

  if (filesError) {
    return NextResponse.json(
      { error: 'No se pudieron consultar las facturas almacenadas.' },
      { status: 500 }
    );
  }

  if (files && files.length > 0) {
    const filePaths = files.map((file) => `${user.id}/${file.name}`);

    const { error: removeFilesError } = await admin.storage
      .from('bills')
      .remove(filePaths);

    if (removeFilesError) {
      return NextResponse.json(
        { error: 'No se pudieron borrar los archivos de facturas.' },
        { status: 500 }
      );
    }
  }

  // 2. Borra los datos asociados al usuario.
  const deletions = await Promise.all([
    admin.from('ai_usage_events').delete().eq('user_id', user.id),
    admin.from('savings_records').delete().eq('user_id', user.id),
    admin.from('savings_opportunities').delete().eq('user_id', user.id),
    admin.from('savings_goals').delete().eq('user_id', user.id),
    admin.from('bills').delete().eq('user_id', user.id),
    admin.from('subscriptions').delete().eq('user_id', user.id),
    admin.from('transactions').delete().eq('user_id', user.id),
    admin.from('user_subscriptions').delete().eq('user_id', user.id),
    admin.from('profiles').delete().eq('id', user.id),
  ]);

  const deletionError = deletions.find((deletion) => deletion.error)?.error;

  if (deletionError) {
    return NextResponse.json(
      { error: 'No se pudieron eliminar todos los datos de la cuenta.' },
      { status: 500 }
    );
  }

  // 3. Borra el usuario de Supabase Auth.
  const { error: deleteUserError } = await admin.auth.admin.deleteUser(
    user.id
  );

  if (deleteUserError) {
    return NextResponse.json(
      { error: 'No se pudo eliminar la cuenta.' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: 'Tu cuenta y todos tus datos han sido eliminados.',
  });
}