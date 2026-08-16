"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/require-admin";
import { prisma } from "@/lib/prisma";
import { IMPERSONATE_COOKIE } from "@/lib/impersonation";

export async function startImpersonation(clientId: string) {
  const admin = await requireAdminSession();
  if (!admin) return;

  const client = await prisma.user.findFirst({ where: { id: clientId, role: "CLIENT" } });
  if (!client) return;

  const jar = await cookies();
  jar.set(IMPERSONATE_COOKIE, clientId, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect("/dashboard");
}

export async function stopImpersonation() {
  const jar = await cookies();
  jar.delete(IMPERSONATE_COOKIE);
  redirect("/admin/clientes");
}
