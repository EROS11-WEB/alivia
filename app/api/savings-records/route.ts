import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const savingsRecordSchema = z.object({
  amount: z.number().positive(),
  description: z.string().max(200).optional(),
  opportunity_id: z.string().uuid().optional(),
  goal_id: z.string().uuid().optional(),
  saved_at: z.string().min(1),
});

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const body = await request.json();
  const result = savingsRecordSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: 'Datos de ahorro inválidos.' },
      { status: 400 }
    );
  }

  const {
    amount,
    description,
    opportunity_id,
    goal_id,
    saved_at,
  } = result.data;

  const { data, error } = await supabase.rpc('create_savings_record', {
    p_amount: amount,
    p_description: description || null,
    p_opportunity_id: opportunity_id || null,
    p_goal_id: goal_id || null,
    p_saved_at: saved_at,
  });

  if (error) {
    return NextResponse.json(
      { error: 'No se pudo registrar el ahorro conseguido.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ data }, { status: 201 });
}