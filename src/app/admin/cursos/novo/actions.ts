"use server";

import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/require-admin";
import { slugify } from "@/lib/slugify";

export type CreateCourseState = { error?: string } | undefined;

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function createCourseAction(
  _prevState: CreateCourseState,
  formData: FormData
): Promise<CreateCourseState> {
  const admin = await requireAdminSession();
  if (!admin) return { error: "Não autorizado." };

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const category = String(formData.get("category") ?? "").trim() || null;
  const targetRegimes = formData.getAll("targetRegimes").map(String).join(",") || null;
  if (!title) return { error: "Informe o título do curso." };

  let coverImageUrl: string | null = null;
  const coverFile = formData.get("coverImageFile") as File | null;
  if (coverFile && coverFile.size > 0) {
    await mkdir(UPLOAD_DIR, { recursive: true });
    const ext = path.extname(coverFile.name) || "";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const buffer = Buffer.from(await coverFile.arrayBuffer());
    await writeFile(path.join(UPLOAD_DIR, safeName), buffer);
    coverImageUrl = `/uploads/${safeName}`;
  }

  let slug = slugify(title);
  const existing = await prisma.course.findUnique({ where: { slug } });
  if (existing) slug = `${slug}-${Date.now().toString(36)}`;

  const course = await prisma.course.create({
    data: { title, slug, description, category, targetRegimes, coverImageUrl, status: "DRAFT" },
  });

  revalidatePath("/admin/cursos");
  redirect(`/admin/cursos/${course.id}`);
}
