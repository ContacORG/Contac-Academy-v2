import { UserPlus, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatCNPJ } from "@/lib/format";
import { approveRegistrationAction } from "./actions";
import { RejectButton } from "./reject-button";

export default async function CadastrosPendentesPage() {
  const pending = await prisma.user.findMany({
    where: { role: "CLIENT", status: "PENDING" },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Cadastros pendentes
        </h1>
        <p className="mt-1 text-sm text-muted">
          Pedidos de acesso feitos pela tela de cadastro. Aprove para liberar o login ou rejeite
          se não reconhecer a empresa.
        </p>
      </div>

      {pending.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border p-12 text-center">
          <CheckCircle2 className="h-8 w-8 text-success" />
          <p className="text-sm text-muted">Nenhum cadastro pendente no momento.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {pending.map((user) => (
            <div
              key={user.id}
              className="flex flex-col gap-4 rounded-xl border border-border bg-surface shadow-soft p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">{user.name}</p>
                  <p className="text-sm text-muted">{user.email}</p>
                  <p className="mt-1 text-sm text-foreground">
                    {user.companyName}
                    {user.cnpj && ` · ${formatCNPJ(user.cnpj)}`}
                  </p>
                  <p className="mt-1 text-xs text-faint">
                    Solicitado em {user.createdAt.toLocaleString("pt-BR")}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2.5">
                <form action={approveRegistrationAction.bind(null, user.id)}>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Aprovar
                  </button>
                </form>
                <RejectButton userId={user.id} userName={user.name} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
