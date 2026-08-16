"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, PlayCircle, FileText, Megaphone, Calendar } from "lucide-react";
import { markNotificationsChecked } from "@/lib/notifications-actions";
import type { NotificationItem } from "@/lib/notifications";

function iconFor(title: string) {
  if (title.includes("aula")) return PlayCircle;
  if (title.includes("material")) return FileText;
  if (title.includes("evento")) return Calendar;
  return Megaphone;
}

export function NotificationBell({
  items,
  initialUnreadCount,
}: {
  items: NotificationItem[];
  initialUnreadCount: number;
}) {
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [, startTransition] = useTransition();

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && unreadCount > 0) {
      setUnreadCount(0);
      startTransition(() => {
        markNotificationsChecked();
      });
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label="Notificações"
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-surface-alt hover:text-foreground"
      >
        <Bell className="h-4.5 w-4.5" style={{ height: 18, width: 18 }} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-critical px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-border bg-surface shadow-elevated"
            >
              <div className="border-b border-border px-4 py-3">
                <p className="text-sm font-semibold text-foreground">Notificações</p>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {items.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-faint">
                    Nenhuma novidade por enquanto.
                  </p>
                ) : (
                  items.map((item) => {
                    const Icon = iconFor(item.title);
                    return (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex items-start gap-3 border-b border-border px-4 py-3 text-sm transition last:border-0 hover:bg-surface-alt"
                      >
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-strong" />
                        <div className="min-w-0">
                          <p className="font-medium text-foreground">{item.title}</p>
                          <p className="truncate text-xs text-muted">{item.description}</p>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
