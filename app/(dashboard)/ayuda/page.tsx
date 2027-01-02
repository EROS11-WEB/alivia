const faqs = [
  {
    question: '¿Cómo añado un gasto o un ingreso?',
    answer:
      'Ve a Mis Gastos, elige si quieres registrar un gasto o ingreso, selecciona una categoría, añade el importe y guarda el movimiento.',
  },
  {
    question: '¿Qué diferencia hay entre ahorro potencial y ahorro conseguido?',
    answer:
      'El ahorro potencial es lo que podrías ahorrar si haces un cambio, como cancelar una suscripción. El ahorro conseguido es dinero que has confirmado y registrado realmente.',
  },
  {
    question: '¿Cómo funcionan las oportunidades de ahorro?',
    answer:
      'ALIVIA detecta, con tus datos registrados, suscripciones que no utilizas o patrones que podrían ayudarte a ahorrar. Tú decides si las descartas o las vinculas a un objetivo.',
  },
  {
    question: '¿Cómo analiza ALIVIA una factura?',
    answer:
      'Subes una imagen o PDF de la factura y la IA extrae datos como importe, periodo y empresa. Antes de usar esos datos, siempre puedes revisarlos, corregirlos y confirmarlos.',
  },
  {
    question: '¿Puedo cancelar ALIVIA Premium?',
    answer:
      'Sí. Cuando los pagos estén disponibles, podrás gestionar, cambiar o cancelar tu plan desde Mi cuenta mediante el portal seguro de Stripe.',
  },
  {
    question: '¿ALIVIA es una entidad financiera?',
    answer:
      'No. ALIVIA ofrece información orientativa basada en los datos que registras. No es una entidad financiera, no proporciona asesoramiento regulado y no garantiza ahorros.',
  },
];

export default function AyudaPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold text-[#0F3D2E]">
        Ayuda y soporte
      </h1>

      <p className="mt-2 text-gray-600">
        Encuentra respuestas rápidas sobre cómo funciona ALIVIA.
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-bold text-[#0F3D2E]">
          Preguntas frecuentes
        </h2>

        <div className="mt-4 flex flex-col gap-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="rounded-xl bg-white p-5 shadow-sm"
            >
              <summary className="cursor-pointer font-medium text-gray-800">
                {faq.question}
              </summary>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-8 rounded-xl bg-[#0F3D2E] p-6 text-white">
        <h2 className="text-lg font-bold">¿Necesitas más ayuda?</h2>

        <p className="mt-2 text-sm text-white/80">
          Estamos preparando un canal de soporte para responder tus dudas.
          Mientras tanto, revisa las preguntas frecuentes antes de continuar.
        </p>

        <button
          type="button"
          disabled
          className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white/60"
        >
          Contactar con soporte · Próximamente
        </button>
      </section>
    </div>
  );
}