"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  FolderOpen,
  Megaphone,
  Calendar,
  BarChart3,
  Settings,
  Menu,
  X,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { logoutAction } from "@/lib/logout-action";
import { Logo } from "@/components/brand/logo";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/cursos", label: "Cursos", icon: GraduationCap },
  { href: "/admin/materiais", label: "Materiais", icon: FolderOpen },
  { href: "/admin/eventos", label: "Eventos", icon: Calendar },
  { href: "/admin/comunicados", label: "Comunicados", icon: Megaphone },
  { href: "/admin/relatorios", label: "Relatórios", icon: BarChart3 },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

export function AdminShell({
  userName,
  children,
}: {
  userName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);

  const renderNav = (scope: string) => (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active ? "text-primary-strong" : "text-muted hover:bg-surface-alt hover:text-foreground"
            }`}
          >
            {active && (
              <motion.div
                layoutId={`${scope}-active-pill`}
                className="absolute inset-0 rounded-lg bg-primary-soft"
                transition={{ type: "spring", stiffness: 500, damping: 34 }}
              />
            )}
            <Icon className="relative z-10" style={{ height: 18, width: 18 }} />
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface py-6 lg:flex">
        <div className="mb-1 px-6">
          <Logo size="sm" />
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-accent-strong">
            Painel administrativo
          </p>
        </div>
        <div className="mb-6 mt-6 px-3">{renderNav("desktop")}</div>
        <div className="mt-auto flex flex-col gap-1 px-3 pt-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-surface-alt hover:text-foreground"
          >
            <ExternalLink style={{ height: 18, width: 18 }} />
            Ver área do cliente
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-surface-alt hover:text-foreground"
            >
              <LogOut style={{ height: 18, width: 18 }} />
              Sair
            </button>
          </form>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-surface py-6">
            <div className="mb-6 flex items-center justify-between px-6">
              <Logo size="sm" />
              <button onClick={() => setMobileOpen(false)} aria-label="Fechar menu">
                <X className="h-5 w-5 text-muted" />
              </button>
            </div>
            {renderNav("mobile")}
            <div className="mt-auto flex flex-col gap-1 px-3 pt-4">
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-surface-alt hover:text-foreground"
                >
                  <LogOut style={{ height: 18, width: 18 }} />
                  Sair
                </button>
              </form>
            </div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:px-8">
          <button
            className="text-foreground lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu"
          >
            <Menu className="h-6 w-6" />
          </button>
          <p className="hidden text-sm text-muted lg:block">Painel administrativo · Contac Academy</p>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-strong">
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className="hidden text-sm font-medium text-foreground sm:block">{userName}</span>
          </div>
        </header>

        <main className="flex-1 px-4 py-8 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
