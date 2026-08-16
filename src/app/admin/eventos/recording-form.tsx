"use client";

import { useActionState } from "react";
import { FormToast } from "@/components/ui/form-toast";
import { updateEventRecording, type EventState } from "./actions";

export function RecordingForm({ eventId, recordingUrl }: { eventId: string; recordingUrl: string | null }) {
  const action = updateEventRecording.bind(null, eventId);
  const [state, formAction, pending] = useActionState<EventState, FormData>(action, undefined);

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input
        name="recordingUrl"
        defaultValue={recordingUrl ?? ""}
        placeholder="Link da gravação"
        className="flex-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-foreground placeholder:text-faint outline-none focus:border-primary focus:ring-2 focus:ring-primary-soft"
      />
      <button
        type="submit"
        disabled={pending}
        className="shrink-0 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-foreground transition hover:bg-surface-alt"
      >
        {pending ? "Salvando..." : "Salvar"}
      </button>
      <FormToast state={state} />
    </form>
  );
}
