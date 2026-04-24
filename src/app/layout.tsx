import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SP-Wiki — Standar Pelayanan Kabupaten',
  description: 'Ensiklopedia Standar Pelayanan Perangkat Daerah Kabupaten.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
