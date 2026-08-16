import { Megaphone, Pin, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { announcementBadgeVariant } from "@/lib/announcement-categories";
import { CreateAnnouncementForm } from "./create-announcement-form";
import { DeleteAnnouncementButton } from "./delete-announcement-button";
import { PinToggleButton } from "./pin-toggle-button";

export default async function AdminComunicadosPage() {
  const [announcements, groups, clients, totalClients] = await Promise.all([
    prisma.announcement.findMany({
      orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }],
      include: {
        group: true,
        targetUser: true,
        _count: { select: { reads: true } },
      },
    }),
    prisma.clientGroup.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { members: true } } } }),
    prisma.user.findMany({ where: { role: "CLIENT" }, orderBy: { name: "asc" } }),
    prisma.user.count({ where: { role: "CLIENT" } }),
  ]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Comunicados
        </h1>
        <p className="mt-1 text-sm text-muted">
          Avisos exibidos no dashboard dos clientes.
        </p>
      </div>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-4 text-sm font-semibold text-foreground">Novo comunicado</h2>
        <CreateAnnouncementForm
          groups={groups.map((g) => ({ id: g.id, name: g.name }))}
          clients={clients.map((c) => ({ id: c.id, name: c.name }))}
        />
      </section>

      <div className="flex flex-col gap-3">
        {announcements.map((a) => {
          const expired = a.expiresAt ? a.expiresAt < new Date() : false;
          const scheduled = a.publishedAt > new Date();
          const audienceSize = a.groupId
            ? groups.find((g) => g.id === a.groupId)?._count.members ?? 0
            : a.targetUserId
              ? 1
              : totalClients;
          const audienceLabel = a.group
            ? `Grupo: ${a.group.name}`
            : a.targetUser
              ? `Cliente: ${a.targetUser.name}`
              : "Todos os clientes";

          return (
            <div
              key={a.id}
              className={`flex items-start justify-between gap-4 rounded-xl border p-5 shadow-soft ${
                a.pinned ? "border-accent-strong/40 bg-accent-soft/30" : "border-border bg-surface"
              }`}
            >
              <div className="min-w-0">
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  {a.pinned ? (
                    <Pin className="h-4 w-4 shrink-0 text-accent-strong" />
                  ) : (
                    <Megaphone className="h-4 w-4 shrink-0 text-accent-strong" />
                  )}
                  <p className="font-semibold text-foreground">{a.title}</p>
                  {a.category && (
                    <Badge variant={announcementBadgeVariant(a.category)}>{a.category}</Badge>
                  )}
                  {scheduled && (
                    <Badge variant="primary">
                      <Clock className="mr-1 inline h-3 w-3" /> Agendado
                    </Badge>
                  )}
                  {expired && <Badge variant="neutral">Expirado</Badge>}
                </div>
                <p className="text-sm text-muted">{a.body}</p>
                <p className="mt-2 text-xs text-faint">
                  {scheduled
                    ? `Publica em ${a.publishedAt.toLocaleString("pt-BR")}`
                    : `Publicado em ${a.publishedAt.toLocaleDateString("pt-BR")}`}
                  {a.expiresAt && ` · Expira em ${a.expiresAt.toLocaleDateString("pt-BR")}`}
                  {" · "}
                  {audienceLabel}
                  {" · "}
                  {a._count.reads} de {audienceSize} visualizaram
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <PinToggleButton announcementId={a.id} pinned={a.pinned} />
                <DeleteAnnouncementButton announcementId={a.id} announcementTitle={a.title} />
              </div>
            </div>
          );
        })}
        {announcements.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
            Nenhum comunicado publicado ainda.
          </p>
        )}
      </div>
    </div>
  );
}
