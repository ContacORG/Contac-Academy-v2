import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CreateClientForm } from "./create-client-form";

export default function NewClientPage() {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link
        href="/admin/clientes"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-primary"
      >
        <ChevronLeft className="h-4 w-4" /> Clientes
      </Link>
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Novo cliente
        </h1>
        <p className="mt-1 text-sm text-muted">
          Cadastre um cliente para liberar o acesso à plataforma.
        </p>
      </div>
      <CreateClientForm />
    </div>
  );
}
