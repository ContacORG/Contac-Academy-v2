import Link from "next/link";
import { Compass } from "lucide-react";
import { Logo } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4 text-center">
      <Logo size="md" />
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-primary-strong">
        <Compass className="h-7 w-7" />
      </div>
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-xl text-primary-strong">
          Página não encontrada
        </h1>
        <p className="mt-1.5 max-w-sm text-sm text-muted">
          O conteúdo que você procura não existe ou não está disponível para o seu acesso.
        </p>
      </div>
      <Link
        href="/dashboard"
        className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
      >
        Voltar para o início
      </Link>
    </div>
  );
}
