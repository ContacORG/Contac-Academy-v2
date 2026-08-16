import { Logo } from "@/components/brand/logo";
import { ForgotForm } from "./forgot-form";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-8">
      <div className="w-full max-w-sm">
        <Logo size="md" className="mb-8" />

        <h1 className="mb-1.5 font-[family-name:var(--font-display)] text-2xl font-semibold text-primary-strong">
          Recuperar senha
        </h1>
        <p className="mb-8 text-sm text-muted">
          Informe o e-mail cadastrado para receber as instruções de redefinição.
        </p>

        <ForgotForm />
      </div>
    </div>
  );
}
