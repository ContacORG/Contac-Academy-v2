import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { EditGroupForm } from "./edit-group-form";
import { DeleteGroupButton } from "./delete-group-button";

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const group = await prisma.clientGroup.findUnique({
    where: { id },
    include: {
      members: { include: { user: true } },
      courseAccess: { include: { course: true } },
    },
  });
  if (!group) notFound();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <Link
        href="/admin/grupos"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Grupos de Clientes
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          {group.name}
        </h1>
        <DeleteGroupButton groupId={group.id} groupName={group.name} />
      </div>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-4 text-base font-semibold text-foreground">Editar grupo</h2>
        <EditGroupForm groupId={group.id} name={group.name} description={group.description} />
      </section>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-1 text-base font-semibold text-foreground">Membros</h2>
        <p className="mb-4 text-sm text-muted">
          A entrada e saída de clientes deste grupo é feita na página de cada cliente.
        </p>
        <div className="flex flex-col divide-y divide-border">
          {group.members.map((m) => (
            <Link
              key={m.userId}
              href={`/admin/clientes/${m.userId}`}
              className="flex items-center justify-between py-2.5 text-sm hover:text-primary"
            >
              <span className="font-medium text-foreground">{m.user.name}</span>
              <span className="text-xs text-faint">{m.user.email}</span>
            </Link>
          ))}
          {group.members.length === 0 && (
            <p className="py-2.5 text-sm text-faint">Nenhum cliente neste grupo ainda.</p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-1 text-base font-semibold text-foreground">Cursos liberados</h2>
        <p className="mb-4 text-sm text-muted">
          A liberação de cursos para este grupo é feita na página de cada curso.
        </p>
        <div className="flex flex-col divide-y divide-border">
          {group.courseAccess.map((ca) => (
            <Link
              key={ca.id}
              href={`/admin/cursos/${ca.courseId}`}
              className="flex items-center py-2.5 text-sm font-medium text-foreground hover:text-primary"
            >
              {ca.course.title}
            </Link>
          ))}
          {group.courseAccess.length === 0 && (
            <p className="py-2.5 text-sm text-faint">Nenhum curso liberado para este grupo.</p>
          )}
        </div>
      </section>
    </div>
  );
}
