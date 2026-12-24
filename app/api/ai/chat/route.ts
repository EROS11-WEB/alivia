import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { registerAiUsage } from '@/lib/ai/rateLimit';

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

  const usage = await registerAiUsage(user.id, 'chat');

    if (!usage.allowed) {
    return NextResponse.json(
      {
        error: `Has alcanzado el límite diario de ${usage.dailyLimit} consultas al asistente. Vuelve a intentarlo mañana.`,
      },
      { status: 429 }
    );
  }

  const { message } = await request.json();

  if (!message || typeof message !== 'string') {
    return NextResponse.json({ error: 'Mensaje inválido' }, { status: 400 });
  }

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
    .select('name, amount, billing_cycle')
    .eq('user_id', user.id)
    .eq('is_active', true);

  const { data: goals } = await supabase
    .from('savings_goals')
    .select('title, target_amount, current_amount, deadline')
    .eq('user_id', user.id);

  const totalIngresos =
    transactions
      ?.filter((transaction) => transaction.type === 'income')
      .reduce((sum, transaction) => sum + transaction.amount, 0) ?? 0;

  const totalGastos =
    transactions
      ?.filter((transaction) => transaction.type === 'expense')
      .reduce((sum, transaction) => sum + transaction.amount, 0) ?? 0;

  const gastosPorCategoria: Record<string, number> = {};

  transactions
    ?.filter((transaction) => transaction.type === 'expense')
    .forEach((transaction) => {
      gastosPorCategoria[transaction.category] =
        (gastosPorCategoria[transaction.category] ?? 0) + transaction.amount;
    });

  const costeMensualSuscripciones =
    subscriptions?.reduce((sum, subscription) => {
      if (subscription.billing_cycle === 'monthly') {
        return sum + subscription.amount;
      }

      if (subscription.billing_cycle === 'yearly') {
        return sum + subscription.amount / 12;
      }

      if (subscription.billing_cycle === 'weekly') {
        return sum + subscription.amount * 4.33;
      }

      return sum;
    }, 0) ?? 0;

  const suscripcionesCalculadas =
    subscriptions?.map((subscription) => {
      const costeMensual =
        subscription.billing_cycle === 'monthly'
          ? subscription.amount
          : subscription.billing_cycle === 'yearly'
            ? subscription.amount / 12
            : subscription.amount * 4.33;

      return {
        nombre: subscription.name,
        ciclo: subscription.billing_cycle,
        importe_original: subscription.amount,
        coste_mensual_calculado: Number(costeMensual.toFixed(2)),
      };
    }) ?? [];

  const objetivosCalculados =
    goals?.map((goal) => ({
      titulo: goal.title,
      importe_objetivo: goal.target_amount,
      importe_ahorrado: goal.current_amount,
      dinero_restante_calculado: Math.max(
        0,
        Number((goal.target_amount - goal.current_amount).toFixed(2))
      ),
      completado: goal.current_amount >= goal.target_amount,
      fecha_limite: goal.deadline,
    })) ?? [];

  const contexto = `
DATOS CALCULADOS POR EL SISTEMA DE ALIVIA:

Resumen mensual:
- Ingresos totales: ${totalIngresos.toFixed(2)} €
- Gastos totales: ${totalGastos.toFixed(2)} €
- Balance calculado: ${(totalIngresos - totalGastos).toFixed(2)} €
- Gastos por categoría ya calculados: ${JSON.stringify(gastosPorCategoria)}

Suscripciones:
- Coste mensual total ya calculado: ${costeMensualSuscripciones.toFixed(2)} €
- Detalle de suscripciones con coste mensual ya calculado:
${JSON.stringify(suscripcionesCalculadas)}

Objetivos:
${JSON.stringify(objetivosCalculados)}
`;

  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 400,
    messages: [
      {
        role: 'user',
        content: `Eres el asistente de ALIVIA, una app de ahorro para jóvenes de 18 a 30 años.

REGLAS OBLIGATORIAS:
- Usa exclusivamente los DATOS CALCULADOS POR EL SISTEMA.
- No hagas cálculos, operaciones, estimaciones ni porcentajes por tu cuenta.
- No inventes cifras, movimientos, gastos, objetivos ni suscripciones.
- Si falta un dato para responder, dilo claramente.
- No eres una entidad financiera y no ofreces asesoramiento financiero regulado.
- Responde en español, con tono cercano, sencillo y profesional.
- Puedes explicar los importes ya calculados, pero no crear números nuevos.

${contexto}

Pregunta del usuario: ${message}`,
      },
    ],
  });

  const block = response.content[0];

  const reply =
    block.type === 'text'
      ? block.text
      : 'No he podido generar una respuesta.';

  return NextResponse.json({ reply });
}