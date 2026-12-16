import { createClient } from "@/lib/supabase/server";
import { MessageForm } from "@/components/message-form";

export default async function NovaMensagemPage() {
  const supabase = await createClient();
  const { data: themes } = await supabase
    .from("themes")
    .select("id, name")
    .eq("is_active", true)
    .order("name");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Nova mensagem</h1>
        <p className="text-sm text-muted-foreground">
          Cadastre a referência bíblica, o sentido principal e o texto da
          mensagem.
        </p>
      </div>
      <MessageForm themes={themes ?? []} />
    </div>
  );
}