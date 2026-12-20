import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MAX_SIZE = 10 * 1024 * 1024; // 10MB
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

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const type = formData.get('type') as string | null;

  if (!file) {
    return NextResponse.json({ error: 'Falta el archivo' }, { status: 400 });
  }

  if (!type || !BILL_TYPES.includes(type)) {
    return NextResponse.json({ error: 'Tipo de factura inválido' }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: 'Formato no permitido' }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: 'El archivo supera los 10MB' }, { status: 400 });
  }

  // 1. Subir a Supabase Storage
  const filePath = `${user.id}/${Date.now()}-${file.name}`;
  const fileBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from('bills')
    .upload(filePath, fileBuffer, { contentType: file.type });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  // 2. Crear registro en la tabla bills (estado: processing)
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

  // 3. Analizar con Claude (visión)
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
              text: `Analiza esta factura de tipo "${type}". Extrae SOLO estos datos en formato JSON (sin texto adicional, solo el JSON):
{
  "amount": número (importe total a pagar, sin símbolo de moneda),
  "period": "texto del periodo de facturación, ej. Noviembre 2025",
  "company": "nombre de la empresa si aparece"
}
Si no encuentras algún dato, pon null en ese campo.`,
            },
          ],
        },
      ],
    });

    const block = response.content[0];
    const text = block.type === 'text' ? block.text : '{}';

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const extractedData = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    const { data: updatedBill } = await supabase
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

    return NextResponse.json({ data: updatedBill }, { status: 201 });
  } catch (aiError) {
    await supabase
      .from('bills')
      .update({ status: 'error' })
      .eq('id', bill.id);

    return NextResponse.json(
      { error: 'No se pudo analizar la factura', details: String(aiError) },
      { status: 500 }
    );
  }
}