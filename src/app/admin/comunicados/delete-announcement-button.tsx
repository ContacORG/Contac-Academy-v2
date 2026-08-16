"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteAnnouncementAction } from "./actions";

export function DeleteAnnouncementButton({
  announcementId,
  announcementTitle,
}: {
  announcementId: string;
  announcementTitle: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (window.confirm(`Excluir o comunicado "${announcementTitle}"?`)) {
          startTransition(() => deleteAnnouncementAction(announcementId));
        }
      }}
      className="rounded p-1.5 text-muted transition hover:bg-critical-soft hover:text-critical disabled:opacity-30"
      aria-label="Excluir comunicado"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
