import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, GraduationCap, FolderOpen, Megaphone, Activity } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { getAccessibleCourseIds } from "@/lib/access";
import { getCourseProgressSummary } from "@/lib/progress";
import { formatCNPJ } from "@/lib/format";
import { EditInfoForm } from "./edit-info-form";
import { ResetPasswordForm } from "./reset-password-form";
import { StatusToggleButton } from "./status-toggle-button";
import { DeleteClientButton } from "./delete-client-button";
import { ImpersonateButton } from "./impersonate-button";
import { updateClientGroups, updateClientCourseAccess } from "./actions";

const ACTIVITY_LABELS: Record<string, string> = {
  LOGIN: "Fez login",
  LESSON_VIEW: "Assistiu a uma aula",
  LESSON_COMPLETE: "Concluiu uma aula",
  MATERIAL_DOWNLOAD: "Baixou um material",
};

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const client = await prisma.user.findUnique({
    where: { id, role: "CLIENT" },
    include: { groups: { include: { group: true } } },
  });
  if (!client) notFound();

  const [allGroups, allCourses, directAccess] = await Promise.all([
    prisma.clientGroup.findMany({ orderBy: { name: "asc" } }),
    prisma.course.findMany({ orderBy: { title: "asc" } }),
    prisma.courseAccess.findMany({ where: { userId: id }, select: { courseId: true } }),
  ]);

  const memberGroupIds = new Set(client.groups.map((g) => g.groupId));
  const directCourseIds = new Set(directAccess.map((a) => a.courseId));
  const groupCourseAccess = await prisma.courseAccess.findMany({
    where: { groupId: { in: [...memberGroupIds] } },
    include: { group: true },
  });
  const courseIdToGroupNames = new Map<string, string[]>();
  for (const ca of groupCourseAccess) {
    if (!ca.group) continue;
    const list = courseIdToGroupNames.get(ca.courseId) ?? [];
    list.push(ca.group.name);
    courseIdToGroupNames.set(ca.courseId, list);
  }

  const updateGroupsAction = updateClientGroups.bind(null, id);
  const updateCourseAccessAction = updateClientCourseAccess.bind(null, id);

  const accessibleCourseIds = await getAccessibleCourseIds(id);
  const accessibleCourses = allCourses.filter((c) => accessibleCourseIds.includes(c.id));
  const [courseProgress, materialDownloads, announcementsVisible, announcementsRead, recentActivity] =
    await Promise.all([
      Promise.all(
        accessibleCourses.map(async (course) => ({
          course,
          progress: await getCourseProgressSummary(id, course.id),
        }))
      ),
      prisma.accessLog.count({ where: { userId: id, action: "MATERIAL_DOWNLOAD" } }),
      prisma.announcement.count({
        where: {
          OR: [
            { groupId: null, targetUserId: null },
            { groupId: { in: [...memberGroupIds] } },
            { targetUserId: id },
          ],
        },
      }),
      prisma.announcementRead.count({ where: { userId: id } }),
      prisma.accessLog.findMany({
        where: { userId: id },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <Link
        href="/admin/clientes"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Clientes
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2.5">
            <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
              {client.name}
            </h1>
            {client.status === "ACTIVE" ? (
              <Badge variant="success">Ativo</Badge>
            ) : (
              <Badge variant="critical">Bloqueado</Badge>
            )}
          </div>
          {client.companyName && (
            <p className="text-sm font-medium text-foreground">
              {client.companyName}
              {client.tradeName && ` (${client.tradeName})`}
              {client.cnpj && ` · ${formatCNPJ(client.cnpj)}`}
            </p>
          )}
          <p className="text-sm text-muted">
            Último acesso:{" "}
            {client.lastLoginAt ? client.lastLoginAt.toLocaleString("pt-BR") : "Nunca acessou"} ·
            Cadastrado em {client.createdAt.toLocaleDateString("pt-BR")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <ImpersonateButton clientId={client.id} />
          <StatusToggleButton clientId={client.id} status={client.status} />
          <DeleteClientButton clientId={client.id} clientName={client.name} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface shadow-soft p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-faint">
            <GraduationCap className="h-3.5 w-3.5" /> Cursos
          </div>
          <p className="text-lg font-semibold text-foreground">{accessibleCourses.length}</p>
          <p className="text-xs text-faint">
            {courseProgress.filter((c) => c.progress.percent === 100).length} concluído(s)
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface shadow-soft p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-faint">
            <FolderOpen className="h-3.5 w-3.5" /> Materiais
          </div>
          <p className="text-lg font-semibold text-foreground">{materialDownloads}</p>
          <p className="text-xs text-faint">baixados</p>
        </div>
        <div className="rounded-xl border border-border bg-surface shadow-soft p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-faint">
            <Megaphone className="h-3.5 w-3.5" /> Comunicados
          </div>
          <p className="text-lg font-semibold text-foreground">
            {announcementsRead} de {announcementsVisible}
          </p>
          <p className="text-xs text-faint">visualizados</p>
        </div>
        <div className="rounded-xl border border-border bg-surface shadow-soft p-4">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-faint">
            <Activity className="h-3.5 w-3.5" /> Atividade
          </div>
          <p className="text-lg font-semibold text-foreground">{recentActivity.length > 0 ? "Ativo" : "—"}</p>
          <p className="text-xs text-faint">
            {recentActivity[0] ? recentActivity[0].createdAt.toLocaleDateString("pt-BR") : "sem registros"}
          </p>
        </div>
      </div>

      {accessibleCourses.length > 0 && (
        <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
          <h2 className="mb-4 text-base font-semibold text-foreground">Progresso nos cursos</h2>
          <div className="flex flex-col gap-3">
            {courseProgress.map(({ course, progress }) => (
              <div key={course.id} className="flex items-center justify-between gap-4 text-sm">
                <span className="font-medium text-foreground">{course.title}</span>
                <span className="text-xs text-faint">
                  {progress.completed}/{progress.total} aulas · {progress.percent}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {recentActivity.length > 0 && (
        <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
          <h2 className="mb-4 text-base font-semibold text-foreground">Atividade recente</h2>
          <div className="flex flex-col gap-2.5">
            {recentActivity.map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-4 text-sm">
                <span className="text-foreground">{ACTIVITY_LABELS[log.action] ?? log.action}</span>
                <span className="text-xs text-faint">{log.createdAt.toLocaleString("pt-BR")}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-4 text-base font-semibold text-foreground">Informações</h2>
        <EditInfoForm
          clientId={client.id}
          name={client.name}
          email={client.email}
          companyName={client.companyName}
          tradeName={client.tradeName}
          cnpj={client.cnpj}
          taxRegime={client.taxRegime}
        />
      </section>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-1 text-base font-semibold text-foreground">Redefinir senha</h2>
        <p className="mb-4 text-sm text-muted">
          Define uma nova senha imediatamente para este cliente.
        </p>
        <ResetPasswordForm clientId={client.id} />
      </section>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-1 text-base font-semibold text-foreground">Grupos de clientes</h2>
        <p className="mb-4 text-sm text-muted">
          Grupos concedem acesso automático aos cursos liberados para o grupo.
        </p>
        <form action={updateGroupsAction} className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            {allGroups.map((group) => (
              <label key={group.id} className="flex items-center gap-2.5 text-sm text-foreground">
                <input
                  type="checkbox"
                  name="groupIds"
                  value={group.id}
                  defaultChecked={memberGroupIds.has(group.id)}
                  className="h-4 w-4 rounded border-border text-primary focus:ring-primary-soft"
                />
                {group.name}
              </label>
            ))}
            {allGroups.length === 0 && (
              <p className="text-sm text-faint">Nenhum grupo cadastrado ainda.</p>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
          >
            Salvar grupos
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-border bg-surface shadow-soft p-6">
        <h2 className="mb-1 text-base font-semibold text-foreground">Acesso a cursos</h2>
        <p className="mb-4 text-sm text-muted">
          Liberação individual, além do que o cliente já recebe por grupo.
        </p>
        <form action={updateCourseAccessAction} className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            {allCourses.map((course) => {
              const viaGroups = courseIdToGroupNames.get(course.id) ?? [];
              return (
                <label key={course.id} className="flex items-center gap-2.5 text-sm text-foreground">
                  <input
                    type="checkbox"
                    name="courseIds"
                    value={course.id}
                    defaultChecked={directCourseIds.has(course.id)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary-soft"
                  />
                  {course.title}
                  {viaGroups.length > 0 && (
                    <span className="text-xs text-faint">(já liberado via {viaGroups.join(", ")})</span>
                  )}
                </label>
              );
            })}
            {allCourses.length === 0 && (
              <p className="text-sm text-faint">Nenhum curso cadastrado ainda.</p>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong"
          >
            Salvar acesso a cursos
          </button>
        </form>
      </section>
    </div>
  );
}
