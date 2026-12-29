import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const updateOpportunitySchema = z.discriminatedUnion('status', [
  z.object({
    status: z.literal('dismissed'),
  }),
  z.object({
    status: z.literal('accepted'),
    linked_goal_id: z.string().uuid(),
    planned_monthly_saving: z.number().positive(),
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
  const result = updateOpportunitySchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: 'Datos de oportunidad inválidos.' },
      { status: 400 }
    );
  }

  if (result.data.status === 'accepted') {
    // Confirmamos que el objetivo elegido pertenece al usuario.
    const { data: goal, error: goalError } = await supabase
      .from('savings_goals')
      .select('id')
      .eq('id', result.data.linked_goal_id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (goalError || !goal) {
      return NextResponse.json(
        { error: 'El objetivo seleccionado no existe.' },
        { status: 404 }
      );
    }

    const { data, error } = await supabase
      .from('savings_opportunities')
      .update({
        status: 'accepted',
        linked_goal_id: result.data.linked_goal_id,
        planned_monthly_saving: result.data.planned_monthly_saving,
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  }

  const { data, error } = await supabase
    .from('savings_opportunities')
    .update({
      status: 'dismissed',
      linked_goal_id: null,
      planned_monthly_saving: null,
    })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}