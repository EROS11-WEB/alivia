import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const updateBillSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('confirm'),
  }),
  z.object({
    action: z.literal('edit'),
    extracted_amount: z.number().min(0),
    extracted_period: z.string().min(1),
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
  const result = updateBillSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: 'Datos de factura inválidos.' },
      { status: 400 }
    );
  }

  const updateData =
    result.data.action === 'confirm'
      ? { status: 'done' }
      : {
          status: 'done',
          extracted_amount: result.data.extracted_amount,
          extracted_period: result.data.extracted_period,
        };

  const { data, error } = await supabase
    .from('bills')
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

  // Solo buscamos facturas pertenecientes al usuario actual.
  const { data: bill, error: billError } = await supabase
    .from('bills')
    .select('id, file_url')
    .eq('id', id)
    .eq('user_id', user.id)
    .single();

  if (billError || !bill) {
    return NextResponse.json(
      { error: 'Factura no encontrada.' },
      { status: 404 }
    );
  }

  const admin = createAdminClient();

  // Borrar primero el archivo privado de Supabase Storage.
  if (bill.file_url) {
    const { error: storageError } = await admin.storage
      .from('bills')
      .remove([bill.file_url]);

    if (storageError) {
      return NextResponse.json(
        { error: 'No se pudo eliminar el archivo de la factura.' },
        { status: 500 }
      );
    }
  }

  // Después, borrar el registro de la base de datos.
  const { error: deleteError } = await supabase
    .from('bills')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (deleteError) {
    return NextResponse.json(
      { error: deleteError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true }, { status: 200 });
}