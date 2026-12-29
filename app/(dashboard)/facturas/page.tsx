import { createClient } from '@/lib/supabase/server';
import BillUploadForm from '@/components/forms/BillUploadForm';
import BillCard from '@/components/bills/BillCard';

type BillForComparison = {
  id: string;
  type: string;
  status: string;
  extracted_amount: number | null;
};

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

  const confirmedBillsByType = new Map<string, BillForComparison[]>();

  (bills ?? []).forEach((bill) => {
    if (
      bill.status !== 'done' ||
      bill.extracted_amount === null ||
      bill.extracted_amount === undefined
    ) {
      return;
    }

    const billsOfSameType = confirmedBillsByType.get(bill.type) ?? [];

    billsOfSameType.push({
      id: bill.id,
      type: bill.type,
      status: bill.status,
      extracted_amount: Number(bill.extracted_amount),
    });

    confirmedBillsByType.set(bill.type, billsOfSameType);
  });

  const comparisonsByBillId = new Map<
    string,
    {
      previousAmount: number;
      difference: number;
      percentage: number;
    }
  >();

  confirmedBillsByType.forEach((billsOfSameType) => {
    // Las facturas vienen ordenadas de más reciente a más antigua.
    // Solo comparamos la más reciente con la inmediatamente anterior.
    if (billsOfSameType.length < 2) {
      return;
    }

    const currentBill = billsOfSameType[0];
    const previousBill = billsOfSameType[1];

    const currentAmount = Number(currentBill.extracted_amount);
    const previousAmount = Number(previousBill.extracted_amount);
    const difference = currentAmount - previousAmount;

    const percentage =
      previousAmount > 0 ? (difference / previousAmount) * 100 : 0;

    comparisonsByBillId.set(currentBill.id, {
      previousAmount,
      difference,
      percentage,
    });
  });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-[#0F3D2E]">
        Analizador de Facturas
      </h1>

      <BillUploadForm />

      <div className="flex flex-col gap-4">
        {bills?.map((bill) => (
          <BillCard
            key={bill.id}
            bill={bill}
            comparison={comparisonsByBillId.get(bill.id) ?? null}
          />
        ))}

        {(!bills || bills.length === 0) && (
          <p className="text-center text-sm text-gray-400">
            Todavía no has subido ninguna factura.
          </p>
        )}
      </div>
    </div>
  );
}