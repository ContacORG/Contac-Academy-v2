import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { userHasCourseAccess } from "@/lib/access";

const VIDEO_DIR = path.join(process.cwd(), "storage", "videos");

const MIME_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".m4v": "video/x-m4v",
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> }
) {
  const { lessonId } = await params;

  const session = await auth();
  if (!session?.user) {
    return new Response("Não autorizado", { status: 401 });
  }

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { module: true },
  });

  if (!lesson || lesson.videoProvider !== "upload" || !lesson.videoUrl) {
    return new Response("Não encontrado", { status: 404 });
  }
  if (/^https?:\/\//.test(lesson.videoUrl)) {
    return new Response("Não encontrado", { status: 404 });
  }

  if (session.user.role !== "ADMIN") {
    const hasAccess = await userHasCourseAccess(session.user.id, lesson.module.courseId);
    if (!hasAccess) return new Response("Não autorizado", { status: 403 });
  }

  const filePath = path.join(VIDEO_DIR, lesson.videoUrl);
  if (!filePath.startsWith(VIDEO_DIR) || !fs.existsSync(filePath)) {
    return new Response("Não encontrado", { status: 404 });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  const range = request.headers.get("range");

  const baseHeaders = {
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
    "Content-Disposition": "inline",
    "Cache-Control": "private, no-store",
  };

  if (!range) {
    const stream = Readable.toWeb(fs.createReadStream(filePath)) as ReadableStream;
    return new Response(stream, {
      status: 200,
      headers: { ...baseHeaders, "Content-Length": String(fileSize) },
    });
  }

  const match = range.match(/bytes=(\d*)-(\d*)/);
  const start = match?.[1] ? parseInt(match[1], 10) : 0;
  const end = match?.[2] ? parseInt(match[2], 10) : fileSize - 1;
  const chunkSize = end - start + 1;

  const stream = Readable.toWeb(fs.createReadStream(filePath, { start, end })) as ReadableStream;
  return new Response(stream, {
    status: 206,
    headers: {
      ...baseHeaders,
      "Content-Length": String(chunkSize),
      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
    },
  });
}
