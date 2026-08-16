import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CreateCourseForm } from "./create-course-form";

export default async function NewCoursePage() {
  const categories = await prisma.category.findMany({
    where: { kind: "course" },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link
        href="/admin/cursos"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Cursos
      </Link>
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Novo curso
        </h1>
        <p className="mt-1 text-sm text-muted">
          Depois de criado, adicione módulos, aulas e libere o acesso para clientes ou grupos.
        </p>
      </div>
      <CreateCourseForm categories={categories.map((c) => c.name)} />
    </div>
  );
}
