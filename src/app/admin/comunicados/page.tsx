import { Megaphone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { announcementBadgeVariant } from "@/lib/announcement-categories";
import { CreateAnnouncementForm } from "./create-announcement-form";
import { DeleteAnnouncementButton } from "./delete-announcement-button";

export default async function AdminComunicadosPage() {
  const announcements = await prisma.announcement.findMany({
    orderBy: { publishedAt: "desc" },
  });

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
        <CreateAnnouncementForm />
      </section>

      <div className="flex flex-col gap-3">
        {announcements.map((a) => {
          const expired = a.expiresAt ? a.expiresAt < new Date() : false;
          return (
            <div key={a.id} className="flex items-start justify-between gap-4 rounded-xl border border-border bg-surface shadow-soft p-5">
              <div className="min-w-0">
                <div className="mb-1.5 flex items-center gap-2.5">
                  <Megaphone className="h-4 w-4 shrink-0 text-accent-strong" />
                  <p className="font-semibold text-foreground">{a.title}</p>
                  {a.category && (
                    <Badge variant={announcementBadgeVariant(a.category)}>{a.category}</Badge>
                  )}
                  {expired && <Badge variant="neutral">Expirado</Badge>}
                </div>
                <p className="text-sm text-muted">{a.body}</p>
                <p className="mt-2 text-xs text-faint">
                  Publicado em {a.publishedAt.toLocaleDateString("pt-BR")}
                  {a.expiresAt && ` · Expira em ${a.expiresAt.toLocaleDateString("pt-BR")}`}
                </p>
              </div>
              <DeleteAnnouncementButton announcementId={a.id} announcementTitle={a.title} />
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
