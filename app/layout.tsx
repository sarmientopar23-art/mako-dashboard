import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MAKO Intelligence',
  description: 'Torre de control para e-commerce argentino',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className="dark">
      <body className="bg-mako-bg text-mako-text antialiased">
        {children}
      </body>
    </html>
  )
}
