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
  if (!name) return { error: "Informe um nome para a categoria." };

  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) return { error: "Já existe uma categoria com esse nome." };

  await prisma.category.create({ data: { name } });
  revalidatePath("/admin/categorias");
  revalidatePath("/admin/cursos/novo");
  revalidatePath("/admin/cursos");
  return { success: "Categoria criada." };
}

export async function deleteCategoryAction(categoryId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/admin/categorias");
  revalidatePath("/admin/cursos/novo");
  revalidatePath("/admin/cursos");
}
