import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CreateGroupForm } from "./create-group-form";

export default async function GruposPage() {
  const groups = await prisma.clientGroup.findMany({
    orderBy: { name: "asc" },
    include: { members: true, courseAccess: true },
  });

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <Link
        href="/admin/clientes"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Clientes
      </Link>
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Grupos de Clientes
        </h1>
        <p className="mt-1 text-sm text-muted">
          Facilite a liberação de conteúdo agrupando clientes por perfil (ex.: Simples
          Nacional, Lucro Real, Clientes Premium).
        </p>
      </div>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-4 text-sm font-semibold text-foreground">Novo grupo</h2>
        <CreateGroupForm />
      </section>

      <div className="flex flex-col gap-3">
        {groups.map((group) => (
          <Link
            key={group.id}
            href={`/admin/grupos/${group.id}`}
            className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface shadow-soft p-5 transition hover:border-primary/40 hover:shadow-card"
          >
            <div>
              <p className="font-semibold text-foreground">{group.name}</p>
              {group.description && (
                <p className="mt-0.5 text-sm text-muted">{group.description}</p>
              )}
            </div>
            <div className="shrink-0 text-right text-xs text-faint">
              <p>{group.members.length} cliente(s)</p>
              <p>{group.courseAccess.length} curso(s) liberado(s)</p>
            </div>
          </Link>
        ))}
        {groups.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
            Nenhum grupo cadastrado ainda.
          </p>
        )}
      </div>
    </div>
  );
}
