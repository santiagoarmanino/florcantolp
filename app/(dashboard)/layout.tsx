import type { Metadata } from 'next';
import './dashboard.css';

export const metadata: Metadata = {
  title: 'Panel de Gestión | Estudio de Canto Flor Rodríguez',
  description: 'Gestión de clases, ausencias, recuperaciones y cuotas — Estudio de Canto Flor Rodríguez.',
  icons: {
    icon: '/assets/favicon.png',
    shortcut: '/assets/favicon.png',
    apple: '/assets/favicon.png',
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-[#f6f2ec] text-[#1a181f] antialiased">
        {children}
      </body>
    </html>
  );
}
