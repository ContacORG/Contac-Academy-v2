import { Building2 } from "lucide-react";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";
import { formatCNPJ } from "@/lib/format";
import { ChangePasswordForm } from "./change-password-form";

export default async function PerfilPage() {
  const session = await getEffectiveSession();
  const user = await prisma.user.findUnique({ where: { id: session!.userId } });
  if (!user) return null;

  const clientSince = user.createdAt.getFullYear();
  const yearsAsClient = new Date().getFullYear() - clientSince;
  const hasCompanyInfo = user.companyName || user.cnpj || user.taxRegime;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Meu Perfil
        </h1>
        <p className="mt-1 text-sm text-muted">Suas informações de acesso à plataforma.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-surface shadow-soft p-6 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-faint">Nome</p>
          <p className="mt-1 font-medium text-foreground">{user.name}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-faint">E-mail</p>
          <p className="mt-1 font-medium text-foreground">{user.email}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-faint">Último acesso</p>
          <p className="mt-1 font-medium text-foreground">
            {user.lastLoginAt
              ? user.lastLoginAt.toLocaleString("pt-BR")
              : "Primeiro acesso"}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-faint">Cliente desde</p>
          <p className="mt-1 font-medium text-foreground">
            Cliente Contac desde {clientSince}
            {yearsAsClient > 0 && (
              <span className="text-muted">
                {" "}
                · há {yearsAsClient} ano{yearsAsClient === 1 ? "" : "s"} construindo resultados
                com a Contac
              </span>
            )}
          </p>
        </div>
      </div>

      {hasCompanyInfo && (
        <div className="rounded-xl border border-border bg-surface shadow-soft p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <Building2 className="h-4.5 w-4.5 text-primary" style={{ height: 18, width: 18 }} />
            <h2 className="text-base font-semibold text-foreground">Minha empresa</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {user.companyName && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-faint">
                  Razão social
                </p>
                <p className="mt-1 font-medium text-foreground">{user.companyName}</p>
              </div>
            )}
            {user.tradeName && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-faint">
                  Nome fantasia
                </p>
                <p className="mt-1 font-medium text-foreground">{user.tradeName}</p>
              </div>
            )}
            {user.cnpj && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-faint">CNPJ</p>
                <p className="mt-1 font-medium text-foreground">{formatCNPJ(user.cnpj)}</p>
              </div>
            )}
            {user.taxRegime && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-faint">
                  Regime tributário
                </p>
                <p className="mt-1 font-medium text-foreground">{user.taxRegime}</p>
              </div>
            )}
          </div>
          <p className="mt-4 text-xs text-faint">
            Dados informativos, atualizados pela equipe Contac. Para corrigir alguma
            informação, fale com o seu responsável na Contac.
          </p>
        </div>
      )}

      {session!.isImpersonating ? (
        <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted">
          A alteração de senha fica indisponível durante a visualização como cliente.
        </p>
      ) : (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-foreground">Alterar senha</h2>
          <ChangePasswordForm />
        </div>
      )}
    </div>
  );
}
