'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/inicio', label: 'Inicio' },
  { href: '/gastos', label: 'Mis Gastos' },
  { href: '/suscripciones', label: 'Suscripciones' },
  { href: '/facturas', label: 'Analizador de Facturas' },
  { href: '/asistente', label: 'Asistente IA' },
  { href: '/objetivos', label: 'Mis Objetivos' },
  { href: '/premium', label: 'Premium' },
  { href: '/cuenta', label: 'Mi cuenta' },
  { href: '/ayuda', label: 'Ayuda' },
];

export default function DashboardNavLinks({
  mobile = false,
}: {
  mobile?: boolean;
}) {
  const pathname = usePathname();

  return (
    <>
      {links.map((link) => {
        const isActive = pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-lg px-4 py-2 text-sm transition-colors ${
              mobile ? 'whitespace-nowrap' : ''
            } ${
              isActive
                ? 'bg-white/20 font-semibold text-white'
                : 'text-white hover:bg-white/10'
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}