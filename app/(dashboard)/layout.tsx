import LogoutButton from '@/components/layout/LogoutButton';
import DashboardNavLinks from '@/components/layout/DashboardNavLinks';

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
          <DashboardNavLinks mobile />
        </nav>
      </header>

      <div className="flex min-h-screen">
        {/* Menú escritorio */}
        <aside className="hidden w-64 flex-col justify-between bg-[#0F3D2E] p-4 text-white md:flex">
          <div>
            <h1 className="mb-8 text-2xl font-bold">ALIVIA</h1>

            <nav className="flex flex-col gap-1">
              <DashboardNavLinks />
            </nav>
          </div>

          <LogoutButton />
        </aside>

        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}