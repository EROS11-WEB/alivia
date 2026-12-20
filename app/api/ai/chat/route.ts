import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { message } = await request.json();

  if (!message || typeof message !== 'string') {
    return NextResponse.json({ error: 'Mensaje inválido' }, { status: 400 });
  }

  // 1. Recopilar datos reales del usuario (código, no IA)
  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const { data: transactions } = await supabase
    .from('transactions')
    .select('type, category, amount, date')
    .eq('user_id', user.id)
    .gte('date', startOfMonth.toISOString());

  const { data: subscriptions } = await supabase
    .from('subscriptions')
    .select('name, amount, billing_cycle, is_active')
    .eq('user_id', user.id)
    .eq('is_active', true);

  const { data: goals } = await supabase
    .from('savings_goals')
    .select('title, target_amount, current_amount, deadline')
    .eq('user_id', user.id);

  const totalIngresos =
    transactions
      ?.filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0) ?? 0;

  const totalGastos =
    transactions
      ?.filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0) ?? 0;

  // 2. Construir el contexto con datos reales
  const contexto = `
Datos reales del usuario este mes:
- Ingresos totales: ${totalIngresos} €
- Gastos totales: ${totalGastos} €
- Movimientos: ${JSON.stringify(transactions ?? [])}
- Suscripciones activas: ${JSON.stringify(subscriptions ?? [])}
- Objetivos de ahorro: ${JSON.stringify(goals ?? [])}
`;

  // 3. Llamar a Claude con los datos reales como contexto
  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 400,
    messages: [
      {
        role: 'user',
        content: `Eres el asistente financiero de ALIVIA, una app de ahorro para jóvenes de 18 a 30 años.

REGLAS IMPORTANTES:
- Usa SOLO los datos reales proporcionados abajo. Nunca inventes cifras.
- Si no hay datos suficientes para responder, dilo claramente.
- No eres una entidad financiera ni das asesoramiento regulado.
- Tono cercano, sencillo y motivador, en español.

${contexto}

Pregunta del usuario: ${message}`,
      },
    ],
  });

  const block = response.content[0];
  const reply = block.type === 'text' ? block.text : 'No he podido generar una respuesta.';

  return NextResponse.json({ reply });
}