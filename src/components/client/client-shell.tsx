"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  GraduationCap,
  FolderOpen,
  Calendar,
  Megaphone,
  UserRound,
  HelpCircle,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { logoutAction } from "@/lib/logout-action";
import { stopImpersonation } from "@/lib/impersonation-actions";
import { Logo } from "@/components/brand/logo";
import { NotificationBell } from "@/components/client/notification-bell";
import { Footer } from "@/components/client/footer";
import type { NotificationItem } from "@/lib/notifications";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Início", icon: LayoutDashboard },
  { href: "/meus-cursos", label: "Cursos", icon: GraduationCap },
  { href: "/materiais", label: "Materiais", icon: FolderOpen },
  { href: "/eventos", label: "Eventos", icon: Calendar },
  { href: "/comunicados", label: "Comunicados", icon: Megaphone },
  { href: "/perfil", label: "Meu Perfil", icon: UserRound },
  { href: "/ajuda", label: "Ajuda", icon: HelpCircle },
];

export function ClientShell({
  userName,
  companyName,
  notifications,
  unreadCount,
  isImpersonating = false,
  adminName,
  children,
}: {
  userName: string;
  companyName?: string | null;
  notifications: NotificationItem[];
  unreadCount: number;
  isImpersonating?: boolean;
  adminName?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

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
    <div className="flex min-h-screen w-full flex-col bg-background">
      {isImpersonating && (
        <div className="flex items-center justify-center gap-3 bg-accent px-4 py-2 text-center text-sm font-medium text-accent-foreground">
          <span>
            Visualizando como <strong>{userName}</strong>
            {adminName ? ` (sessão de ${adminName})` : ""}
          </span>
          <form action={stopImpersonation}>
            <button type="submit" className="underline hover:no-underline">
              Voltar ao admin
            </button>
          </form>
        </div>
      )}
      <div className="flex min-h-0 w-full flex-1">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface py-6 lg:flex">
        <div className="mb-8 px-6">
          <Logo size="sm" />
        </div>
        {renderNav("desktop")}
        <div className="mt-auto px-3 pt-4">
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

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-surface py-6">
            <div className="mb-8 flex items-center justify-between px-6">
              <Logo size="sm" />
              <button onClick={() => setMobileOpen(false)} aria-label="Fechar menu">
                <X className="h-5 w-5 text-muted" />
              </button>
            </div>
            {renderNav("mobile")}
            <div className="mt-auto px-3 pt-4">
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
          <p className="hidden text-sm text-muted lg:block">
            Área exclusiva de clientes · Contac Academy
          </p>
          <div className="flex items-center gap-3">
            <NotificationBell items={notifications} initialUnreadCount={unreadCount} />
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-semibold text-primary-strong">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-medium text-foreground">{userName}</p>
                {companyName && <p className="text-xs text-faint">{companyName}</p>}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-8 lg:px-8">{children}</main>
        <Footer />
      </div>
      </div>
    </div>
  );
}
