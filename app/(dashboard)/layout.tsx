import Link from "next/link";

const links = [
  { href: "/inicio", label: "Inicio" },
  { href: "/gastos", label: "Mis Gastos" },
  { href: "/suscripciones", label: "Suscripciones" },
  { href: "/facturas", label: "Analizador de Facturas" },
  { href: "/asistente", label: "Asistente IA" },
  { href: "/objetivos", label: "Mis Objetivos" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Barra lateral */}
      <aside className="w-64 bg-[#0F3D2E] text-white flex flex-col p-6">
        <h1 className="text-2xl font-bold mb-10">ALIVIA</h1>
        <nav className="flex flex-col gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-4 py-2 rounded-lg hover:bg-white/10 transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Contenido de cada pantalla */}
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}