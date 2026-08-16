"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteCategoryAction } from "./actions";

export function DeleteCategoryButton({
  categoryId,
  categoryName,
}: {
  categoryId: string;
  categoryName: string;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (
          window.confirm(
            `Excluir a categoria "${categoryName}"? Cursos já cadastrados com essa categoria não serão alterados, mas ela deixará de aparecer nas opções.`
          )
        ) {
          startTransition(() => deleteCategoryAction(categoryId));
        }
      }}
      className="rounded p-1.5 text-muted transition hover:bg-critical-soft hover:text-critical disabled:opacity-30"
      aria-label="Excluir categoria"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
