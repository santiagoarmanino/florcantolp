'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Music,
  Receipt,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { cn, ROLE_LABELS } from '@/lib/utils';

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Array<'admin' | 'assistant' | 'teacher' | 'student'>;
};

const NAV_ITEMS: NavItem[] = [
  { href: '/panel', label: 'Resumen', icon: LayoutDashboard, roles: ['admin', 'assistant', 'teacher', 'student'] },
  { href: '/panel/clases', label: 'Agenda y Clases', icon: CalendarDays, roles: ['admin', 'assistant', 'teacher'] },
  { href: '/panel/alumnos', label: 'Alumnos', icon: Users, roles: ['admin', 'assistant', 'teacher'] },
  { href: '/panel/pagos', label: 'Pagos y Cuotas', icon: Receipt, roles: ['admin', 'assistant'] },
  { href: '/panel/mis-clases', label: 'Mis Clases', icon: Music, roles: ['student'] },
  { href: '/panel/mis-pagos', label: 'Mis Pagos', icon: CreditCard, roles: ['student'] },
  { href: '/panel/config', label: 'Configuración', icon: Settings, roles: ['admin', 'assistant'] },
];

export default function PanelShell({
  userName,
  role,
  children,
}: {
  userName: string;
  role: 'admin' | 'assistant' | 'teacher' | 'student';
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const roleBadgeColor: Record<string, string> = {
    admin: 'bg-[#a0325a] text-white',
    assistant: 'bg-[#4b69f0] text-white',
    teacher: 'bg-[#29725f] text-white',
    student: 'bg-[#f4d068] text-[#1a181f]',
  };

  return (
    <div className="min-h-screen bg-[#f6f2ec] text-[#1a181f] lg:flex">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-black/10 bg-[#fffdf9]/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-black/15 bg-white"
            aria-label="Abrir menú"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <p className="font-display text-sm font-extrabold leading-none">Flor Rodríguez</p>
            <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${roleBadgeColor[role]}`}>
              {ROLE_LABELS[role]}
            </span>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-68 flex-col justify-between border-r-2 border-[#1a181f]/12 bg-[#fffdf9] p-5 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div>
          <div className="flex items-start justify-between">
            <div>
              <p className="font-display text-lg font-black tracking-tight text-[#1a181f]">
                flor rodríguez
              </p>
              <p className="text-xs font-semibold text-[#1a181f]/55">Estudio de Canto · Gestión</p>
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1 text-[#1a181f]/60 hover:bg-black/5 lg:hidden"
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 rounded-2xl border border-black/10 bg-[#f6f2ec] p-3.5">
            <p className="truncate text-sm font-bold text-[#1a181f]">{userName}</p>
            <span
              className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${roleBadgeColor[role]}`}
            >
              {ROLE_LABELS[role]}
            </span>
          </div>

          <nav className="mt-6 space-y-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/panel'
                  ? pathname === '/panel'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition',
                    isActive
                      ? 'bg-[#1a181f] text-white shadow-[3px_3px_0px_#4b69f0]'
                      : 'text-[#1a181f]/75 hover:bg-black/5 hover:text-[#1a181f]'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-black/10 pt-4">
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 px-4 py-6 sm:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
