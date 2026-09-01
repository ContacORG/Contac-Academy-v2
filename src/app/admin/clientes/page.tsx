import Link from "next/link";
import { Plus, UsersRound, Search, UserPlus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";

const FILTERS = [
  { value: "todos", label: "Todos" },
  { value: "ativos", label: "Ativos" },
  { value: "bloqueados", label: "Bloqueados" },
  { value: "nunca-acessaram", label: "Nunca acessaram" },
  { value: "inativos-30d", label: "Inativos há 30 dias" },
];

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filtro?: string }>;
}) {
  const { q, filtro = "todos" } = await searchParams;

  const [allClients, pendingCount] = await Promise.all([
    prisma.user.findMany({
      where: { role: "CLIENT", status: { not: "PENDING" } },
      orderBy: { createdAt: "desc" },
      include: { groups: { include: { group: true } } },
    }),
    prisma.user.count({ where: { role: "CLIENT", status: "PENDING" } }),
  ]);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const filtered = allClients.filter((client) => {
    if (q) {
      const term = q.toLowerCase();
      const matches =
        client.name.toLowerCase().includes(term) ||
        client.email.toLowerCase().includes(term) ||
        (client.companyName ?? "").toLowerCase().includes(term);
      if (!matches) return false;
    }
    if (filtro === "ativos") return client.status === "ACTIVE";
    if (filtro === "bloqueados") return client.status === "BLOCKED";
    if (filtro === "nunca-acessaram") return !client.lastLoginAt;
    if (filtro === "inativos-30d") return !client.lastLoginAt || client.lastLoginAt < thirtyDaysAgo;
    return true;
  });

  const buildHref = (nextFiltro: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (nextFiltro !== "todos") params.set("filtro", nextFiltro);
    const qs = params.toString();
    return qs ? `/admin/clientes?${qs}` : "/admin/clientes";
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
            Clientes
          </h1>
          <p className="mt-1 text-sm text-muted">
            {filtered.length} de {allClients.length} cliente{allClients.length === 1 ? "" : "s"}.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2.5">
          <Link
            href="/admin/cadastros"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-alt"
          >
            <UserPlus className="h-4 w-4" /> Cadastros pendentes
            {pendingCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-accent-foreground">
                {pendingCount}
              </span>
            )}
          </Link>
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

      <div className="flex flex-col gap-3">
        <form method="get" className="relative max-w-sm">
          {filtro !== "todos" && <input type="hidden" name="filtro" value={filtro} />}
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
          <input
            type="text"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Buscar por nome, e-mail ou empresa..."
            className="w-full rounded-lg border border-border bg-surface py-2.5 pl-9 pr-3.5 text-sm text-foreground placeholder:text-faint outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-soft"
          />
        </form>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Link
              key={f.value}
              href={buildHref(f.value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                filtro === f.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface-alt text-muted hover:text-foreground"
              }`}
            >
              {f.label}
            </Link>
          ))}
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
            {filtered.map((client) => (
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
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">
                  {allClients.length === 0
                    ? "Nenhum cliente cadastrado ainda."
                    : "Nenhum cliente encontrado com esses filtros."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
