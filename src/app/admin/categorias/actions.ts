"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";

export type CategoryState = { error?: string; success?: string } | undefined;

export async function createCategoryAction(
  _prevState: CategoryState,
  formData: FormData
): Promise<CategoryState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const name = String(formData.get("name") ?? "").trim();
  const kind = String(formData.get("kind") ?? "course").trim() === "material" ? "material" : "course";
  if (!name) return { error: "Informe um nome para a categoria." };

  const existing = await prisma.category.findFirst({ where: { name, kind } });
  if (existing) return { error: "Já existe uma categoria com esse nome." };

  await prisma.category.create({ data: { name, kind } });
  revalidatePath("/admin/categorias");
  revalidatePath("/admin/cursos/novo");
  revalidatePath("/admin/cursos");
  revalidatePath("/admin/materiais");
  return { success: "Categoria criada." };
}

export async function deleteCategoryAction(categoryId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categorias");
  revalidatePath("/admin/cursos/novo");
  revalidatePath("/admin/cursos");
  revalidatePath("/admin/materiais");
}
