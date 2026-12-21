import ChatBox from '@/components/forms/ChatBox';

export default function AsistentePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-6">
        Asistente IA
      </h1>

      <ChatBox />

      <p className="mt-4 text-xs text-gray-500">
        ALIVIA ofrece información orientativa basada en los datos que registras.
        No es una entidad financiera ni proporciona asesoramiento financiero
        regulado. No se garantizan ahorros.
      </p>
    </div>
  );
}