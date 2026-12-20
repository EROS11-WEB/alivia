import { createClient } from '@/lib/supabase/server';
import BillUploadForm from '@/components/forms/BillUploadForm';
import BillCard from '@/components/bills/BillCard';

export default async function FacturasPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: bills } = await supabase
    .from('bills')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false });

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#0F3D2E] mb-6">
        Analizador de Facturas
      </h1>

      <BillUploadForm />

      <div className="flex flex-col gap-4">
        {bills?.map((bill) => (
          <BillCard key={bill.id} bill={bill} />
        ))}

        {(!bills || bills.length === 0) && (
          <p className="text-gray-400 text-sm text-center">
            Todavía no has subido ninguna factura.
          </p>
        )}
      </div>
    </div>
  );
}