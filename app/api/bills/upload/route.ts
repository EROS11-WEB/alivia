import { createClient } from '@/lib/supabase/server';
import { getPremiumAccess } from '@/lib/premium/access';
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const BILL_TYPES = ['electricity', 'water', 'phone', 'internet'];

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  // Límites mensuales según el plan del usuario.
  const premiumAccess = await getPremiumAccess(user.id);
  const monthlyBillLimit = premiumAccess.hasPremiumAccess ? 5 : 1;

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { count, error: countError } = await supabase
    .from('bills')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', startOfMonth.toISOString());

  if (countError) {
    return NextResponse.json(
      { error: 'No se pudo comprobar el límite de facturas.' },
      { status: 500 }
    );
  }

  if ((count ?? 0) >= monthlyBillLimit) {
    return NextResponse.json(
      {
        error: `Has alcanzado el límite mensual de ${monthlyBillLimit} factura${
          monthlyBillLimit === 1 ? '' : 's'
        }. ${
          premiumAccess.hasPremiumAccess
            ? 'Vuelve a intentarlo el próximo mes.'
            : 'Activa Premium para analizar hasta 5 facturas al mes.'
        }`,
      },
      { status: 429 }
    );
  }

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const type = formData.get('type') as string | null;

  if (!file) {
    return NextResponse.json({ error: 'Falta el archivo' }, { status: 400 });
  }

  if (!type || !BILL_TYPES.includes(type)) {
    return NextResponse.json(
      { error: 'Tipo de factura inválido' },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: 'Formato no permitido. Usa PDF, JPG o PNG.' },
      { status: 400 }
    );
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: 'El archivo supera los 10 MB.' },
      { status: 400 }
    );
  }

  // 1. Subir el archivo al bucket privado.
  const filePath = `${user.id}/${Date.now()}-${file.name}`;
  const fileBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from('bills')
    .upload(filePath, fileBuffer, {
      contentType: file.type,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  // 2. Crear el registro antes del análisis.
  const { data: bill, error: insertError } = await supabase
    .from('bills')
    .insert({
      user_id: user.id,
      type,
      file_url: filePath,
      status: 'processing',
    })
    .select()
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  // 3. Analizar la factura con Claude.
  try {
    const base64 = Buffer.from(fileBuffer).toString('base64');

    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: [
            file.type === 'application/pdf'
              ? {
                  type: 'document',
                  source: {
                    type: 'base64',
                    media_type: 'application/pdf',
                    data: base64,
                  },
                }
              : {
                  type: 'image',
                  source: {
                    type: 'base64',
                    media_type: file.type as 'image/jpeg' | 'image/png',
                    data: base64,
                  },
                },
            {
              type: 'text',
              text: `Analiza esta factura de tipo "${type}".

Extrae SOLO estos datos en formato JSON y sin texto adicional:

{
  "amount": número o null,
  "period": "periodo de facturación o null",
  "company": "nombre de la empresa o null"
}

El importe debe ser el total a pagar, sin símbolo de moneda.
Si no encuentras un dato, usa null.`,
            },
          ],
        },
      ],
    });

    const block = response.content[0];
    const text = block.type === 'text' ? block.text : '{}';

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const extractedData = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    const { data: updatedBill, error: updateError } = await supabase
      .from('bills')
      .update({
        status: 'processed',
        extracted_amount: extractedData.amount ?? null,
        extracted_period: extractedData.period ?? null,
        extracted_data: extractedData,
      })
      .eq('id', bill.id)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ data: updatedBill }, { status: 201 });
  } catch {
    await supabase
      .from('bills')
      .update({ status: 'error' })
      .eq('id', bill.id);

    return NextResponse.json(
      { error: 'No se pudo analizar la factura.' },
      { status: 500 }
    );
  }
}