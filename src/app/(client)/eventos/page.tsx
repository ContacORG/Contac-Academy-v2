import Link from "next/link";
import { Calendar, MapPin, Video, PlayCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { getEventStatus } from "@/lib/event-status";
import { AddToCalendarButton } from "@/components/client/add-to-calendar-button";

export default async function EventosPage() {
  const events = await prisma.event.findMany({
    orderBy: { startsAt: "desc" },
    include: { course: true },
  });

  const withStatus = events.map((event) => ({
    event,
    status: getEventStatus(event.startsAt, event.recordingUrl),
  }));

  const upcoming = withStatus
    .filter((e) => e.status.status === "em-breve" || e.status.status === "hoje" || e.status.status === "ao-vivo")
    .reverse();
  const past = withStatus.filter((e) => e.status.status === "gravacao" || e.status.status === "encerrado");

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Eventos
        </h1>
        <p className="mt-1 text-sm text-muted">
          Encontros ao vivo e bate-papos com a equipe Contac.
        </p>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Próximos encontros</h2>
        {upcoming.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
            Nenhum encontro agendado no momento. Fique de olho em Comunicados — avisamos por lá
            assim que um novo encontro for marcado.
          </p>
        ) : (
          upcoming.map(({ event, status }) => (
            <div
              key={event.id}
              className="flex flex-col gap-4 rounded-xl border border-border bg-surface shadow-soft p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-primary-soft text-primary-strong">
                  <span className="text-[10px] font-semibold uppercase tracking-wide">
                    {event.startsAt.toLocaleDateString("pt-BR", { month: "short" })}
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-lg font-bold leading-none">
                    {event.startsAt.getDate()}
                  </span>
                </div>
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <p className="font-semibold text-foreground">{event.title}</p>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  {event.description && (
                    <p className="mb-1.5 text-sm text-muted">{event.description}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {event.startsAt.toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      {event.isOnline ? (
                        <Video className="h-3.5 w-3.5" />
                      ) : (
                        <MapPin className="h-3.5 w-3.5" />
                      )}
                      {event.isOnline ? "Online" : event.location || "Presencial"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <AddToCalendarButton
                  id={event.id}
                  title={event.title}
                  description={event.description}
                  startsAt={event.startsAt.toISOString()}
                  location={event.isOnline ? event.meetingUrl : event.location}
                />
                {event.isOnline && event.meetingUrl && (
                  <a
                    href={event.meetingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
                  >
                    Participar do encontro
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-foreground">Encontros anteriores</h2>
        {past.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
            Você ainda não participou de nenhum encontro. As gravações dos próximos eventos
            aparecerão aqui.
          </p>
        ) : (
          past.map(({ event, status }) => (
            <div
              key={event.id}
              className="flex flex-col gap-3 rounded-xl border border-border bg-surface shadow-soft p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <p className="font-semibold text-foreground">{event.title}</p>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
                <p className="text-xs text-faint">
                  {event.startsAt.toLocaleDateString("pt-BR")}
                  {event.course && ` · ${event.course.title}`}
                </p>
              </div>
              {event.recordingUrl ? (
                <a
                  href={event.recordingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                >
                  <PlayCircle className="h-4 w-4" /> Assistir gravação
                </a>
              ) : (
                <span className="text-xs text-faint">Gravação em breve</span>
              )}
            </div>
          ))
        )}
      </section>

      {events.length === 0 && (
        <p className="text-center text-xs text-faint">
          Novidades sobre eventos aparecem também em{" "}
          <Link href="/comunicados" className="text-primary hover:underline">
            Comunicados
          </Link>
          .
        </p>
      )}
    </div>
  );
}
