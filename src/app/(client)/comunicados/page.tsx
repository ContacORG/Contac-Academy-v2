import { Megaphone, Pin } from "lucide-react";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { announcementBadgeVariant } from "@/lib/announcement-categories";
import { getVisibleAnnouncements } from "@/lib/announcements";

export default async function ComunicadosPage() {
  const session = await getEffectiveSession();
  const userId = session!.userId;

  const announcements = await getVisibleAnnouncements(userId);

  if (announcements.length > 0) {
    await Promise.all(
      announcements.map((a) =>
        prisma.announcementRead.upsert({
          where: { userId_announcementId: { userId, announcementId: a.id } },
          update: {},
          create: { userId, announcementId: a.id },
        })
      )
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Comunicados
        </h1>
        <p className="mt-1 text-sm text-muted">
          Avisos e atualizações importantes publicados pela Contac.
        </p>
      </div>

      {announcements.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
          Nenhum comunicado por aqui ainda. Assim que a Contac publicar uma novidade, ela
          aparecerá nesta página.
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {announcements.map((a) => {
            const expired = a.expiresAt ? a.expiresAt < new Date() : false;
            return (
              <div
                key={a.id}
                className={`rounded-xl border p-5 shadow-soft ${
                  a.pinned ? "border-accent-strong/40 bg-accent-soft/40" : "border-border bg-surface"
                }`}
              >
                <div className="mb-2 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    {a.pinned ? (
                      <Pin className="h-4 w-4 shrink-0 text-accent-strong" />
                    ) : (
                      <Megaphone className="h-4 w-4 shrink-0 text-accent-strong" />
                    )}
                    <h2 className="font-semibold text-foreground">{a.title}</h2>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {a.category && (
                      <Badge variant={announcementBadgeVariant(a.category)}>{a.category}</Badge>
                    )}
                    {expired && <Badge variant="neutral">Expirado</Badge>}
                  </div>
                </div>
                <p className="text-sm text-muted">{a.body}</p>
                {a.linkUrl && (
                  <a
                    href={a.linkUrl}
                    className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
                  >
                    Saiba mais
                  </a>
                )}
                <p className="mt-3 text-xs text-faint">
                  {a.publishedAt.toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
