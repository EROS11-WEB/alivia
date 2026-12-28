'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function TransactionFilters({
  categories,
}: {
  categories: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [type, setType] = useState(searchParams.get('type') ?? '');
  const [category, setCategory] = useState(
    searchParams.get('category') ?? ''
  );

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (search.trim()) {
      params.set('search', search.trim());
    }

    if (type) {
      params.set('type', type);
    }

    if (category) {
      params.set('category', category);
    }

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };

  const handleReset = () => {
    setSearch('');
    setType('');
    setCategory('');
    router.push(pathname);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 grid gap-3 rounded-xl bg-white p-4 shadow-sm md:grid-cols-4"
    >
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Buscar descripción..."
        className="rounded-lg border px-3 py-2 text-sm"
      />

      <select
        value={type}
        onChange={(event) => setType(event.target.value)}
        className="rounded-lg border px-3 py-2 text-sm"
      >
        <option value="">Todos los tipos</option>
        <option value="expense">Gastos</option>
        <option value="income">Ingresos</option>
      </select>

      <select
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        className="rounded-lg border px-3 py-2 text-sm"
      >
        <option value="">Todas las categorías</option>

        {categories.map((categoryOption) => (
          <option key={categoryOption} value={categoryOption}>
            {categoryOption}
          </option>
        ))}
      </select>

      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-[#0F3D2E] px-4 py-2 text-sm font-medium text-white"
        >
          Filtrar
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          Limpiar
        </button>
      </div>
    </form>
  );
}