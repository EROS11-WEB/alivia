import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { amount } = await request.json();

  if (typeof amount !== 'number' || amount <= 0) {
    return NextResponse.json({ error: 'Importe inválido' }, { status: 400 });
  }

  const { data: goal, error: fetchError } = await supabase
    .from('savings_goals')
    .select('current_amount')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (fetchError || !goal) {
    return NextResponse.json({ error: 'Objetivo no encontrado' }, { status: 404 });
  }

  const newAmount = goal.current_amount + amount;

  const { data, error } = await supabase
    .from('savings_goals')
    .update({ current_amount: newAmount })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 200 });
}