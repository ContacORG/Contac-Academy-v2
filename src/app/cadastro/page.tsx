import Link from "next/link";
import { ShieldCheck, Award, Users2 } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SignupForm } from "./signup-form";

export default function CadastroPage() {
  return (
    <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary-strong p-12 text-primary-foreground lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(130% 110% at 0% 0%, var(--primary-mid) 0%, var(--primary-strong) 58%)",
          }}
        />
        <div aria-hidden className="bg-grid-light pointer-events-none absolute inset-0 opacity-40" />
        <div aria-hidden className="bg-hero-glow pointer-events-none absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl"
        />

        <Logo onDark size="lg" className="relative z-10" />

        <div className="relative z-10 max-w-md">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium uppercase tracking-wide text-white/80 backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            Solicitação de acesso
          </span>
          <p className="mb-4 font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.15] tracking-tight text-white text-balance">
            Peça acesso à área exclusiva de clientes.
          </p>
          <p className="text-[15px] leading-relaxed text-white/70">
            Preencha seus dados e nossa equipe libera o acesso aos cursos e materiais assim que
            confirmar que sua empresa é cliente Contac.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-5 border-t border-white/10 pt-8">
            <div>
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                <Award className="h-4.5 w-4.5 text-accent" style={{ height: 18, width: 18 }} />
              </div>
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                20+ anos
              </p>
              <p className="text-xs text-white/60">de experiência contábil</p>
            </div>
            <div>
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                <Users2 className="h-4.5 w-4.5 text-accent" style={{ height: 18, width: 18 }} />
              </div>
              <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                Time dedicado
              </p>
              <p className="text-xs text-white/60">de especialistas</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/40">
          &copy; {new Date().getFullYear()} Contac Contabilidade. Acesso restrito a clientes autorizados.
        </p>
      </div>

      <div className="relative flex items-center justify-center bg-background p-6 sm:p-8">
        <div aria-hidden className="bg-noise-soft pointer-events-none absolute inset-0" />
        <div className="relative w-full max-w-sm rounded-2xl border border-border bg-surface p-8 shadow-elevated sm:p-9">
          <Logo size="md" className="mb-8 lg:hidden" />

          <h1 className="mb-1.5 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-primary-strong">
            Solicitar acesso
          </h1>
          <p className="mb-8 text-sm text-muted">
            Já é cliente cadastrado?{" "}
            <Link href="/login" className="font-medium text-accent-strong hover:underline">
              Entrar
            </Link>
          </p>

          <SignupForm />
        </div>
      </div>
    </div>
  );
}
