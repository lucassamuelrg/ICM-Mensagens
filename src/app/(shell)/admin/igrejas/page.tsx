import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveChurch } from "@/app/actions/admin";

export default async function AdminIgrejasPage() {
  const supabase = await createClient();
  const { data: churches } = await supabase
    .from("igrejas")
    .select("*")
    .order("nome");

  return (
    <div className="space-y-6">
      <PageIntro />
      <form action={saveChurch} className="grid max-w-xl gap-3 rounded-xl border border-border bg-card p-4">
        <h2 className="font-medium">Nova igreja</h2>
        <div>
          <Label htmlFor="nome">Nome</Label>
          <Input id="nome" name="nome" required />
        </div>
        <div>
          <Label htmlFor="bairro">Bairro</Label>
          <Input id="bairro" name="bairro" required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="cidade">Cidade</Label>
            <Input id="cidade" name="cidade" defaultValue="Belo Horizonte" />
          </div>
          <div>
            <Label htmlFor="uf">UF</Label>
            <Input id="uf" name="uf" defaultValue="MG" maxLength={2} />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="ativo" defaultChecked />
          Ativa
        </label>
        <Button type="submit">Cadastrar</Button>
      </form>
      <ul className="space-y-3">
        {(churches ?? []).map((c) => (
          <li
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-4"
          >
            <div>
              <p className="font-medium">{c.nome}</p>
              <p className="text-sm text-muted-foreground">
                {c.bairro}, {c.cidade} — {c.uf}
              </p>
            </div>
            <span className="text-xs text-muted-foreground">
              {c.ativo ? "Ativa" : "Inativa"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PageIntro() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Igrejas</h1>
      <p className="text-sm text-muted-foreground">
        Igrejas com usuários ou registros de uso não podem ser excluídas.
      </p>
    </div>
  );
}