"use client";

import { useRef } from "react";
import { extractYouTubeId, extractVimeoId } from "@/lib/video-source";
import { updateLessonPosition } from "@/app/(client)/cursos/[cursoId]/aulas/[aulaId]/actions";

const POSITION_UPDATE_INTERVAL_SECONDS = 10;

export function VideoPlayer({
  lessonId,
  videoUrl,
  videoProvider,
}: {
  lessonId: string;
  videoUrl: string | null;
  videoProvider: string | null;
}) {
  const lastReportedAt = useRef(0);

  if (!videoUrl) {
    return (
      <div className="flex aspect-video w-full items-center justify-center text-sm text-white/50">
        Vídeo em breve
      </div>
    );
  }

  if (videoProvider === "vimeo") {
    const id = extractVimeoId(videoUrl);
    return (
      <iframe
        src={`https://player.vimeo.com/video/${id}`}
        className="aspect-video w-full"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    );
  }

  if (videoProvider === "youtube") {
    const id = extractYouTubeId(videoUrl);
    return (
      <iframe
        src={`https://www.youtube.com/embed/${id}`}
        className="aspect-video w-full"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
    );
  }

  const src = /^https?:\/\//.test(videoUrl) ? videoUrl : `/api/stream/${lessonId}`;

  const reportPosition = (video: HTMLVideoElement, force = false) => {
    const position = Math.floor(video.currentTime);
    const duration = Math.floor(video.duration || 0);
    if (!force && position - lastReportedAt.current < POSITION_UPDATE_INTERVAL_SECONDS) return;
    lastReportedAt.current = position;
    updateLessonPosition(lessonId, position, duration);
  };

  return (
    <video
      key={lessonId}
      controls
      controlsList="nodownload noremoteplayback"
      disablePictureInPicture
      onContextMenu={(e) => e.preventDefault()}
      onTimeUpdate={(e) => reportPosition(e.currentTarget)}
      onPause={(e) => reportPosition(e.currentTarget, true)}
      className="aspect-video w-full bg-black"
      src={src}
    />
  );
}
