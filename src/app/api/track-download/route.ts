import { NextRequest, NextResponse } from "next/server";
import { getEffectiveSession } from "@/lib/impersonation";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getEffectiveSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.text();
  let materialId: string | undefined;
  try {
    materialId = JSON.parse(body).materialId;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (!materialId) return NextResponse.json({ ok: false }, { status: 400 });

  await prisma.accessLog.create({
    data: { userId: session.userId, action: "MATERIAL_DOWNLOAD", entityId: materialId },
  });

  return NextResponse.json({ ok: true });
}
