import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function explainSavingOpportunity(
  title: string,
  description: string,
  potentialSaving: number
): Promise<string> {
  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5',
    max_tokens: 150,
    messages: [
      {
        role: 'user',
        content: `Eres el asistente de ALIVIA, una app de ahorro para jóvenes de 18 a 30 años. 
Explica de forma breve, cercana y motivadora esta oportunidad de ahorro, SIN inventar datos ni prometer resultados garantizados.

Título: ${title}
Descripción: ${description}
Ahorro potencial: ${potentialSaving} € al año

Responde en máximo 2 frases, en español, tono cercano pero profesional.`,
      },
    ],
  });

  const block = message.content[0];
  return block.type === 'text' ? block.text : '';
}