"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, X, Phone, Mail, Clock } from "lucide-react";
import { whatsappLink } from "@/lib/support";

type SupportWidgetProps = {
  whatsappNumber: string | null;
  phoneNumber: string | null;
  email: string | null;
  businessHours: string | null;
  message: string | null;
};

export function SupportWidget({
  whatsappNumber,
  phoneNumber,
  email,
  businessHours,
  message,
}: SupportWidgetProps) {
  const [open, setOpen] = useState(false);
  const waLink = whatsappLink(whatsappNumber, message);

  const hasAnyContact = waLink || phoneNumber || email;
  if (!hasAnyContact) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3 print:hidden">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-72 overflow-hidden rounded-xl border border-border bg-surface shadow-elevated"
          >
            <div className="bg-primary-strong px-4 py-3.5 text-primary-foreground">
              <p className="text-sm font-semibold">Suporte de atendimento</p>
              <p className="text-xs text-white/70">Fale com a equipe Contac</p>
            </div>
            <div className="flex flex-col gap-1 p-2">
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground transition hover:bg-surface-alt"
                >
                  <MessageCircle className="h-4 w-4 text-success" />
                  <span>WhatsApp</span>
                </a>
              )}
              {phoneNumber && (
                <a
                  href={`tel:${phoneNumber.replace(/\D/g, "")}`}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground transition hover:bg-surface-alt"
                >
                  <Phone className="h-4 w-4 text-primary" />
                  <span>{phoneNumber}</span>
                </a>
              )}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground transition hover:bg-surface-alt"
                >
                  <Mail className="h-4 w-4 text-accent-strong" />
                  <span className="truncate">{email}</span>
                </a>
              )}
              {businessHours && (
                <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-muted">
                  <Clock className="h-4 w-4 shrink-0" />
                  <span>{businessHours}</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Fechar suporte" : "Abrir suporte"}
        className="flex h-13 w-13 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-accent-glow transition hover:scale-105 hover:bg-accent-strong"
        style={{ height: "52px", width: "52px" }}
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
      </button>
    </div>
  );
}
