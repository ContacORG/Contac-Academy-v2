"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

type ToastState = { error?: string; success?: string | boolean } | undefined;

export function FormToast({ state }: { state: ToastState }) {
  const lastState = useRef<ToastState>(undefined);

  useEffect(() => {
    if (state === lastState.current) return;
    lastState.current = state;
    if (state?.error) toast.error(state.error);
    if (typeof state?.success === "string") toast.success(state.success);
  }, [state]);

  return null;
}
