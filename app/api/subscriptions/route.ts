import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const subscriptionSchema = z.object({
  name: z.string().min(1),
  amount: z.number().positive(),
  billing_cycle: z.enum(['monthly', 'yearly', 'weekly']),
  category: z.string().min(1),
  next_renewal_date: z.string(),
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
  const result = subscriptionSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: 'Datos inválidos', details: result.error.flatten() },
      { status: 400 }
    );
  }

    const { data, error } = await supabase
    .from('subscriptions')
    .insert({
      user_id: user.id,
      ...result.data,
      is_active: true,
      last_used_at: null,
    })
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data }, { status: 201 });
}