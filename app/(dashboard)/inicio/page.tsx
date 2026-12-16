import { createClient } from '@/lib/supabase/server';

export default async function InicioPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Buscamos el perfil del usuario (nombre, etc.)
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user?.id)
    .single();

  const nombre = profile?.full_name || 'Usuario';

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-2">
        Hola, {nombre} 👋
      </h1>
      <p className="text-gray-600 mb-8">
        Este es tu resumen financiero.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <p className="text-sm text-gray-500">Ingresos este mes</p>
          <p className="text-2xl font-bold text-[#0F3D2E] mt-1">0 €</p>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <p className="text-sm text-gray-500">Gastos este mes</p>
          <p className="text-2xl font-bold text-[#0F3D2E] mt-1">0 €</p>
        </div>

        <div className="bg-white rounded-xl shadow p-6 border border-gray-100">
          <p className="text-sm text-gray-500">Ahorro potencial detectado</p>
          <p className="text-2xl font-bold text-green-600 mt-1">0 €</p>
        </div>
      </div>

      <div className="mt-8 bg-white rounded-xl shadow p-6 border border-gray-100">
        <p className="text-gray-500 text-center py-8">
          Todavía no tienes datos. Empieza añadiendo un gasto o una suscripción. 🚀
        </p>
      </div>
    </div>
  );
}