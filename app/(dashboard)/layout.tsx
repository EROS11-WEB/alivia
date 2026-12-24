import Link from 'next/link';
import LogoutButton from '@/components/layout/LogoutButton';

const links = [
  { href: '/inicio', label: 'Inicio' },
  { href: '/gastos', label: 'Mis Gastos' },
  { href: '/suscripciones', label: 'Suscripciones' },
  { href: '/facturas', label: 'Analizador de Facturas' },
  { href: '/asistente', label: 'Asistente IA' },
  { href: '/objetivos', label: 'Mis Objetivos' },
  { href: '/premium', label: 'Premium' },
  { href: '/cuenta', label: 'Mi cuenta' },
];

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Menú móvil */}
      <header className="bg-[#0F3D2E] text-white md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-xl font-bold">ALIVIA</h1>

          <div className="w-28">
            <LogoutButton />
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm hover:bg-white/10"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </header>

      <div className="flex min-h-screen">
        {/* Menú escritorio */}
        <aside className="hidden w-64 flex-col justify-between bg-[#0F3D2E] p-4 text-white md:flex">
          <div>
            <h1 className="mb-8 text-2xl font-bold">ALIVIA</h1>

            <nav className="flex flex-col gap-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg px-4 py-2 hover:bg-white/10"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <LogoutButton />
        </aside>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}