import Link from "next/link";
import { Plus, UsersRound } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";

export default async function ClientesPage() {
  const clients = await prisma.user.findMany({
    where: { role: "CLIENT" },
    orderBy: { createdAt: "desc" },
    include: { groups: { include: { group: true } } },
  });

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
            Clientes
          </h1>
          <p className="mt-1 text-sm text-muted">
            {clients.length} cliente{clients.length === 1 ? "" : "s"} cadastrado
            {clients.length === 1 ? "" : "s"}.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            href="/admin/grupos"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-alt"
          >
            <UsersRound className="h-4 w-4" /> Grupos
          </Link>
          <Link
            href="/admin/clientes/novo"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
          >
            <Plus className="h-4 w-4" /> Novo cliente
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-soft">
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-faint">
              <th className="px-5 py-3 font-medium">Cliente</th>
              <th className="px-5 py-3 font-medium">Grupos</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Último acesso</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id} className="border-b border-border last:border-0 hover:bg-surface-alt">
                <td className="px-5 py-3.5">
                  <Link href={`/admin/clientes/${client.id}`} className="block">
                    <p className="font-medium text-foreground">{client.name}</p>
                    <p className="text-xs text-faint">
                      {client.companyName ? `${client.companyName} · ` : ""}
                      {client.email}
                    </p>
                  </Link>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {client.groups.length === 0 ? (
                      <span className="text-xs text-faint">—</span>
                    ) : (
                      client.groups.map((g) => (
                        <Badge key={g.groupId} variant="neutral">
                          {g.group.name}
                        </Badge>
                      ))
                    )}
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  {client.status === "ACTIVE" ? (
                    <Badge variant="success">Ativo</Badge>
                  ) : (
                    <Badge variant="critical">Bloqueado</Badge>
                  )}
                </td>
                <td className="px-5 py-3.5 text-xs text-muted">
                  {client.lastLoginAt ? client.lastLoginAt.toLocaleString("pt-BR") : "Nunca acessou"}
                </td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">
                  Nenhum cliente cadastrado ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
