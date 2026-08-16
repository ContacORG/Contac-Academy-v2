import { Eye } from "lucide-react";
import { startImpersonation } from "@/lib/impersonation-actions";

export function ImpersonateButton({ clientId }: { clientId: string }) {
  return (
    <form action={startImpersonation.bind(null, clientId)}>
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-surface-alt"
      >
        <Eye className="h-4 w-4" /> Visualizar como cliente
      </button>
    </form>
  );
}
