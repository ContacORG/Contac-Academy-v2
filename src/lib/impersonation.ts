import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const IMPERSONATE_COOKIE = "impersonate_client_id";

export type EffectiveSession = {
  userId: string;
  name: string;
  role: "ADMIN" | "CLIENT";
  isImpersonating: boolean;
  adminName?: string;
};

export async function getEffectiveSession(): Promise<EffectiveSession | null> {
  const session = await auth();
  if (!session?.user) return null;

  if (session.user.role === "ADMIN") {
    const jar = await cookies();
    const impersonateId = jar.get(IMPERSONATE_COOKIE)?.value;
    if (impersonateId) {
      const target = await prisma.user.findFirst({ where: { id: impersonateId, role: "CLIENT" } });
      if (target) {
        return {
          userId: target.id,
          name: target.name,
          role: "CLIENT",
          isImpersonating: true,
          adminName: session.user.name ?? "Administrador",
        };
      }
    }
  }

  return {
    userId: session.user.id,
    name: session.user.name ?? "",
    role: session.user.role,
    isImpersonating: false,
  };
}
