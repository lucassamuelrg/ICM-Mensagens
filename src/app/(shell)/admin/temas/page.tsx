import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveTheme } from "@/app/actions/admin";

export default async function AdminTemasPage() {
  const supabase = await createClient();
  const { data: themes } = await supabase
    .from("themes")
    .select("*")
    .order("name");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Temas</h1>
      <form
        action={saveTheme}
        className="grid max-w-xl gap-3 rounded-xl border border-border bg-card p-4"
      >
        <h2 className="font-medium">Novo tema</h2>
        <div>
          <Label htmlFor="name">Nome</Label>
          <Input id="name" name="name" required />
        </div>
        <div>
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" required placeholder="transformacao-de-vida" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_active" defaultChecked />
          Ativo
        </label>
        <Button type="submit">Salvar tema</Button>
      </form>
      <ul className="space-y-2">
        {(themes ?? []).map((t) => (
          <li
            key={t.id}
            className="rounded-lg border border-border bg-card px-4 py-3 text-sm"
          >
            {t.name}{" "}
            <span className="text-muted-foreground">({t.slug})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}