import { Calendar, MapPin, Video } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { CreateEventForm } from "./create-event-form";
import { DeleteEventButton } from "./delete-event-button";
import { RecordingForm } from "./recording-form";

export default async function AdminEventosPage() {
  const [events, courses] = await Promise.all([
    prisma.event.findMany({ orderBy: { startsAt: "desc" }, include: { course: true } }),
    prisma.course.findMany({ orderBy: { title: "asc" } }),
  ]);

  const now = new Date();
  const upcoming = events.filter((e) => e.startsAt >= now).reverse();
  const past = events.filter((e) => e.startsAt < now);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Eventos
        </h1>
        <p className="mt-1 text-sm text-muted">
          Encontros ao vivo e bate-papos para os clientes da Contac Academy.
        </p>
      </div>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-4 text-sm font-semibold text-foreground">Novo evento</h2>
        <CreateEventForm courses={courses} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-foreground">Próximos eventos</h2>
        {upcoming.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
            Nenhum evento futuro agendado.
          </p>
        )}
        {upcoming.map((event) => (
          <div
            key={event.id}
            className="flex items-start justify-between gap-4 rounded-xl border border-border bg-surface shadow-soft p-5"
          >
            <div className="min-w-0">
              <div className="mb-1.5 flex items-center gap-2.5">
                <p className="font-semibold text-foreground">{event.title}</p>
                <Badge variant="accent">Próximo</Badge>
              </div>
              {event.description && <p className="text-sm text-muted">{event.description}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-faint">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {event.startsAt.toLocaleString("pt-BR", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  {event.isOnline ? <Video className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
                  {event.isOnline ? "Online" : event.location || "Presencial"}
                </span>
                {event.course && <span>Curso: {event.course.title}</span>}
              </div>
            </div>
            <DeleteEventButton eventId={event.id} eventTitle={event.title} />
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-foreground">Eventos passados</h2>
        {past.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted">
            Nenhum evento realizado ainda.
          </p>
        )}
        {past.map((event) => (
          <div
            key={event.id}
            className="flex flex-col gap-3 rounded-xl border border-border bg-surface shadow-soft p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="font-semibold text-foreground">{event.title}</p>
              <p className="text-xs text-faint">
                {event.startsAt.toLocaleDateString("pt-BR")}
                {event.recordingUrl ? " · Gravação disponível" : " · Sem gravação"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <RecordingForm eventId={event.id} recordingUrl={event.recordingUrl} />
              <DeleteEventButton eventId={event.id} eventTitle={event.title} />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
