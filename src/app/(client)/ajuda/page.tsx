import { MessageCircle, PlayCircle, FolderOpen, Calendar, KeyRound } from "lucide-react";
import { getSupportSettings, whatsappLink } from "@/lib/support";

const TOPICS = [
  {
    icon: PlayCircle,
    question: "Como acessar os cursos?",
    answer:
      "Vá em \"Cursos\" no menu lateral. Lá aparecem todos os treinamentos liberados para a sua empresa, com seu progresso em cada um. Clique em um curso para ver os módulos e aulas.",
  },
  {
    icon: FolderOpen,
    question: "Como baixar materiais?",
    answer:
      "Em \"Materiais\" você encontra tudo o que foi disponibilizado pela Contac — guias, checklists e planilhas. Também é possível baixar materiais específicos dentro de cada aula.",
  },
  {
    icon: Calendar,
    question: "Como entrar nos eventos?",
    answer:
      "Em \"Eventos\" ficam os próximos encontros ao vivo. Quando estiver perto do horário, o botão \"Participar do encontro\" abre a chamada. Você também pode clicar em \"Adicionar à agenda\" para não esquecer.",
  },
  {
    icon: KeyRound,
    question: "Como alterar minha senha?",
    answer:
      "Vá em \"Meu Perfil\" e use o formulário \"Alterar senha\" na parte de baixo da página.",
  },
];

export default async function AjudaPage() {
  const support = await getSupportSettings();
  const waLink = whatsappLink(support.whatsappNumber, "Olá! Estou com uma dúvida sobre a Contac Academy.");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl text-primary-strong">
          Ajuda
        </h1>
        <p className="mt-1 text-sm text-muted">
          Respostas rápidas para as dúvidas mais comuns sobre a Contac Academy.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {TOPICS.map((topic) => (
          <div key={topic.question} className="rounded-xl border border-border bg-surface shadow-soft p-5">
            <div className="mb-1.5 flex items-center gap-2.5">
              <topic.icon className="h-4 w-4 shrink-0 text-primary" />
              <p className="font-semibold text-foreground">{topic.question}</p>
            </div>
            <p className="text-sm text-muted">{topic.answer}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-dashed border-border p-6 text-center">
        <div className="mb-2 flex items-center justify-center gap-2 text-foreground">
          <MessageCircle className="h-4 w-4 text-success" />
          <p className="font-semibold">Não encontrou o que precisava?</p>
        </div>
        <p className="mb-4 text-sm text-muted">Fale direto com a equipe Contac.</p>
        {waLink ? (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition hover:bg-accent-strong"
          >
            Falar com a Contac
          </a>
        ) : (
          <p className="text-xs text-faint">Use o botão de suporte no canto da tela.</p>
        )}
      </div>
    </div>
  );
}
