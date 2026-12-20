'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const BILL_TYPES = [
  { value: 'electricity', label: 'Electricidad' },
  { value: 'water', label: 'Agua' },
  { value: 'phone', label: 'Teléfono' },
  { value: 'internet', label: 'Internet' },
];

export default function BillUploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState('electricity');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      setError('Selecciona un archivo primero.');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const res = await fetch('/api/bills/upload', {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'No se pudo analizar la factura.');
      setLoading(false);
      return;
    }

    setFile(null);
    setLoading(false);
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl shadow-sm mb-8 flex flex-col gap-4"
    >
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        className="border rounded-lg px-3 py-2"
      >
        {BILL_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
        className="border rounded-lg px-3 py-2"
      />

      <button
        type="submit"
        disabled={loading}
        className="bg-[#0F3D2E] text-white rounded-lg px-4 py-2"
      >
        {loading ? 'Analizando factura... (puede tardar unos segundos)' : 'Subir y analizar factura'}
      </button>

      {error && <p className="text-red-500 text-sm">{error}</p>}
    </form>
  );
}