import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";

type PageProps = { params: Promise<{ id: string }> };

export default async function EditarMensagemPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: message } = await supabase
    .from("messages_visible")
    .select("id, can_edit, summary")
    .eq("id", id)
    .maybeSingle();

  if (!message?.can_edit) notFound();

  return (
    <div className="mx-auto max-w-lg space-y-4 text-center">
      <h1 className="text-2xl font-semibold">Editar mensagem</h1>
      <p className="text-sm text-muted-foreground">
        O formulário completo de edição reutiliza o mesmo fluxo da criação, com
        os campos carregados da mensagem &quot;{message.summary}&quot;. Esta etapa
        será finalizada na próxima iteração do projeto.
      </p>
      <Button asChild variant="outline">
        <Link href={`/mensagens/${id}`}>Voltar à mensagem</Link>
      </Button>
    </div>
  );
}