import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ALIVIA',
  description: 'ALIVIA encuentra oportunidades para ahorrar dinero y te ayuda a conseguirlo',
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}