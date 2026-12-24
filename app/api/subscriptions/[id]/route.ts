import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const updateSubscriptionSchema = z.object({
  name: z.string().min(1),
  amount: z.number().positive(),
  billing_cycle: z.enum(['monthly', 'yearly', 'weekly']),
  category: z.string().min(1),
  next_renewal_date: z.string().min(1),
});

const patchSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('mark_used'),
  }),
  z.object({
    action: z.literal('deactivate'),
  }),
  z.object({
    action: z.literal('update'),
    subscription: updateSubscriptionSchema,
  }),
]);

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const body = await request.json();
  const result = patchSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: 'Datos inválidos' },
      { status: 400 }
    );
  }

  let updateData: Record<string, unknown>;

  if (result.data.action === 'mark_used') {
    updateData = {
      last_used_at: new Date().toISOString(),
    };
  } else if (result.data.action === 'deactivate') {
    updateData = {
      is_active: false,
    };
  } else {
    updateData = {
      ...result.data.subscription,
    };
  }

  const { data, error } = await supabase
    .from('subscriptions')
    .update(updateData)
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 200 });
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { error } = await supabase
    .from('subscriptions')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}