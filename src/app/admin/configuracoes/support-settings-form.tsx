"use client";

import { useActionState } from "react";
import { MessageCircle } from "lucide-react";
import { FormToast } from "@/components/ui/form-toast";
import { updateSupportSettings, type SupportSettingsState } from "./actions";
import type { SupportSettings } from "@prisma/client";

export function SupportSettingsForm({ settings }: { settings: SupportSettings }) {
  const [state, formAction, pending] = useActionState<SupportSettingsState, FormData>(
    updateSupportSettings,
    undefined
  );

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="whatsappNumber" className="text-sm font-medium text-foreground">
          Número do WhatsApp
        </label>
        <input
          id="whatsappNumber"
          name="whatsappNumber"
          type="text"
          defaultValue={settings.whatsappNumber ?? ""}
          placeholder="Ex.: 5511999999999 (DDI + DDD + número, só dígitos)"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
        <p className="text-xs text-faint">
          Exibido como botão de atendimento para os clientes na área logada.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="phoneNumber" className="text-sm font-medium text-foreground">
          Telefone de atendimento
        </label>
        <input
          id="phoneNumber"
          name="phoneNumber"
          type="text"
          defaultValue={settings.phoneNumber ?? ""}
          placeholder="(11) 4000-0000"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          E-mail de atendimento
        </label>
        <input
          id="email"
          name="email"
          type="email"
          defaultValue={settings.email ?? ""}
          placeholder="atendimento@contac.net.br"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="businessHours" className="text-sm font-medium text-foreground">
          Horário de atendimento
        </label>
        <input
          id="businessHours"
          name="businessHours"
          type="text"
          defaultValue={settings.businessHours ?? ""}
          placeholder="Segunda a sexta, das 9h às 18h"
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className="text-sm font-medium text-foreground">
          Mensagem inicial do WhatsApp
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          defaultValue={settings.message ?? ""}
          placeholder="Olá! Preciso de ajuda com a plataforma de treinamentos da Contac."
          className="rounded-lg border border-border bg-surface px-3.5 py-2.5 text-[15px] text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
        />
        <p className="text-xs text-faint">
          Preenchida automaticamente quando o cliente clica em falar no WhatsApp.
        </p>
      </div>

      <FormToast state={state} />

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center gap-2 self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        <MessageCircle className="h-4 w-4" />
        {pending ? "Salvando..." : "Salvar configurações de suporte"}
      </button>
    </form>
  );
}
