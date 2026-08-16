import { getSupportSettings } from "@/lib/support";
import { SupportSettingsForm } from "./support-settings-form";

export default async function ConfiguracoesPage() {
  const settings = await getSupportSettings();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Configurações
        </h1>
        <p className="mt-1 text-sm text-muted">
          Preferências gerais da plataforma.
        </p>
      </div>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-1 text-base font-semibold text-foreground">
          Suporte de atendimento
        </h2>
        <p className="mb-6 text-sm text-muted">
          Esses dados aparecem no botão de suporte exibido para os clientes na
          área logada da plataforma.
        </p>
        <SupportSettingsForm settings={settings} />
      </section>
    </div>
  );
}
