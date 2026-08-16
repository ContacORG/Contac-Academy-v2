import { Logo } from "@/components/brand/logo";
import { ResetForm } from "./reset-form";

export default async function ResetPasswordPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <div className="w-full max-w-sm">
        <Logo size="md" className="mb-8" />

        <h1 className="mb-1.5 font-[family-name:var(--font-display)] text-2xl font-semibold text-primary-strong">
          Definir nova senha
        </h1>
        <p className="mb-8 text-sm text-muted">
          Escolha uma nova senha para acessar a plataforma.
        </p>

        <ResetForm token={token} />
      </div>
    </div>
  );
}
