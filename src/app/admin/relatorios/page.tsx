import { prisma } from "@/lib/prisma";
import { getAccessibleCourseIds } from "@/lib/access";
import { getCourseProgressSummary } from "@/lib/progress";

export default async function RelatoriosPage() {
  const courses = await prisma.course.findMany({
    orderBy: { title: "asc" },
    include: {
      modules: { include: { lessons: true } },
      courseAccess: true,
    },
  });

  const clients = await prisma.user.findMany({
    where: { role: "CLIENT" },
    orderBy: { name: "asc" },
  });

  const courseRows = await Promise.all(
    courses.map(async (course) => {
      const lessonCount = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
      const clientsForCourse = await prisma.user.findMany({
        where: {
          role: "CLIENT",
          OR: [
            { courseAccess: { some: { courseId: course.id } } },
            { groups: { some: { group: { courseAccess: { some: { courseId: course.id } } } } } },
          ],
        },
      });

      let percentSum = 0;
      let counted = 0;
      let neverAccessed = 0;
      let started = 0;
      let completed = 0;

      for (const client of clientsForCourse) {
        const summary = await getCourseProgressSummary(client.id, course.id);
        if (summary.total === 0) continue;
        percentSum += summary.percent;
        counted++;

        if (summary.completed === 0) neverAccessed++;
        else if (summary.percent === 100) completed++;
        else started++;
      }

      return {
        course,
        lessonCount,
        clientsWithAccess: clientsForCourse.length,
        neverAccessed,
        started,
        completed,
        avgCompletion: counted > 0 ? Math.round(percentSum / counted) : 0,
      };
    })
  );

  const clientRows = await Promise.all(
    clients.map(async (client) => {
      const courseIds = await getAccessibleCourseIds(client.id);
      if (courseIds.length === 0) {
        return { client, coursesCount: 0, avgCompletion: 0 };
      }
      const summaries = await Promise.all(
        courseIds.map((id) => getCourseProgressSummary(client.id, id))
      );
      const avg = Math.round(summaries.reduce((sum, s) => sum + s.percent, 0) / summaries.length);
      return { client, coursesCount: courseIds.length, avgCompletion: avg };
    })
  );

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Relatórios
        </h1>
        <p className="mt-1 text-sm text-muted">
          Progresso e alcance de cada curso e cliente na plataforma.
        </p>
      </div>

      <section>
        <h2 className="mb-4 text-base font-semibold text-foreground">Por curso</h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-soft">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-faint">
                <th className="px-5 py-3 font-medium">Curso</th>
                <th className="px-5 py-3 font-medium">Acesso</th>
                <th className="px-5 py-3 font-medium">Nunca acessaram</th>
                <th className="px-5 py-3 font-medium">Iniciaram</th>
                <th className="px-5 py-3 font-medium">Concluíram</th>
                <th className="px-5 py-3 font-medium">Conclusão média</th>
              </tr>
            </thead>
            <tbody>
              {courseRows.map((row) => (
                <tr key={row.course.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3.5 font-medium text-foreground">
                    {row.course.title}
                    <p className="text-xs font-normal text-faint">{row.lessonCount} aulas</p>
                  </td>
                  <td className="px-5 py-3.5 tabular-nums text-muted">{row.clientsWithAccess}</td>
                  <td className="px-5 py-3.5 tabular-nums text-muted">{row.neverAccessed}</td>
                  <td className="px-5 py-3.5 tabular-nums text-accent-strong">{row.started}</td>
                  <td className="px-5 py-3.5 tabular-nums text-success">{row.completed}</td>
                  <td className="px-5 py-3.5 tabular-nums font-medium text-primary-strong">
                    {row.avgCompletion}%
                  </td>
                </tr>
              ))}
              {courseRows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-muted">
                    Nenhum curso cadastrado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-base font-semibold text-foreground">Por cliente</h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-soft">
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-faint">
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Cursos liberados</th>
                <th className="px-5 py-3 font-medium">Conclusão média</th>
              </tr>
            </thead>
            <tbody>
              {clientRows.map((row) => (
                <tr key={row.client.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3.5 font-medium text-foreground">{row.client.name}</td>
                  <td className="px-5 py-3.5 tabular-nums text-muted">{row.coursesCount}</td>
                  <td className="px-5 py-3.5 tabular-nums font-medium text-accent-strong">
                    {row.avgCompletion}%
                  </td>
                </tr>
              ))}
              {clientRows.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-5 py-8 text-center text-sm text-muted">
                    Nenhum cliente cadastrado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
