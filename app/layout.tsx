import Link from 'next/link'
import LogoutButton from '@/components/layout/LogoutButton'

const links = [
  { href: '/inicio', label: 'Inicio' },
  { href: '/gastos', label: 'Mis Gastos' },
  { href: '/suscripciones', label: 'Suscripciones' },
  { href: '/facturas', label: 'Analizador de Facturas' },
  { href: '/asistente', label: 'Asistente IA' },
  { href: '/objetivos', label: 'Mis Objetivos' },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-64 bg-[#0F3D2E] text-white flex flex-col justify-between p-4">
        <div>
          <h1 className="text-2xl font-bold mb-8 px-4">ALIVIA</h1>
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <LogoutButton />
      </aside>

      <main className="flex-1 p-8">{children}</main>
    </div>
  )
}
