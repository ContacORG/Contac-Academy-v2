import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCourseTheme } from "@/lib/course-themes";
import { CreateCategoryForm } from "./create-category-form";
import { DeleteCategoryButton } from "./delete-category-button";

export default async function CategoriasPage() {
  const [courseCategories, materialCategories] = await Promise.all([
    prisma.category.findMany({ where: { kind: "course" }, orderBy: { name: "asc" } }),
    prisma.category.findMany({ where: { kind: "material" }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <Link
        href="/admin/cursos"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Cursos
      </Link>
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Categorias
        </h1>
        <p className="mt-1 text-sm text-muted">
          Gerencie as categorias usadas em cursos e materiais.
        </p>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-base font-semibold text-foreground">Categorias de curso</h2>
        <div className="rounded-xl border border-border bg-surface shadow-soft p-6">
          <CreateCategoryForm kind="course" placeholder="Nome da categoria (ex.: Societário)" />
        </div>
        <div className="flex flex-col gap-2">
          {courseCategories.map((category) => {
            const theme = getCourseTheme(category.name);
            return (
              <div
                key={category.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface shadow-soft p-4"
              >
                <div className="flex items-center gap-3">
                  <span className="h-8 w-8 shrink-0 rounded-lg" style={{ background: theme.gradient }} aria-hidden />
                  <p className="font-semibold text-foreground">{category.name}</p>
                </div>
                <DeleteCategoryButton categoryId={category.id} categoryName={category.name} />
              </div>
            );
          })}
          {courseCategories.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
              Nenhuma categoria de curso cadastrada ainda.
            </p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-base font-semibold text-foreground">Categorias de material</h2>
        <div className="rounded-xl border border-border bg-surface shadow-soft p-6">
          <CreateCategoryForm kind="material" placeholder="Nome da categoria (ex.: Checklists)" />
        </div>
        <div className="flex flex-col gap-2">
          {materialCategories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface shadow-soft p-4"
            >
              <p className="font-semibold text-foreground">{category.name}</p>
              <DeleteCategoryButton categoryId={category.id} categoryName={category.name} />
            </div>
          ))}
          {materialCategories.length === 0 && (
            <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted">
              Nenhuma categoria de material cadastrada ainda.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
