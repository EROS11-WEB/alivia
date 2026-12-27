import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const updateOpportunitySchema = z.object({
  status: z.enum(['accepted', 'dismissed']),
});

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
      { error: 'Estado de oportunidad inválido.' },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from('savings_opportunities')
    .update({ status: result.data.status })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}