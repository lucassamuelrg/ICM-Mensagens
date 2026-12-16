import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserProfile } from "@/lib/profile";
import { AppLogo } from "@/components/app-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { selectChurch } from "@/app/actions/church";
import { signOut } from "@/app/actions/auth";

export default async function SelecionarIgrejaPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getUserProfile(supabase, user.id);
  if (!profile || profile.status !== "approved") redirect("/pendente");
  if (profile.church_id) redirect("/");

  const { data: churches } = await supabase
    .from("igrejas")
    .select("id, nome, bairro, cidade")
    .eq("ativo", true)
    .order("nome");

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <AppLogo size="sm" className="mb-4" />
          <CardTitle>Selecione sua igreja</CardTitle>
          <p className="text-sm text-muted-foreground">
            Para registrar usos e participar da comunidade, informe a igreja onde
            você congrega. Essa escolha só pode ser alterada pelo administrador.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={selectChurch} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="churchId">Igreja</Label>
              <select
                id="churchId"
                name="churchId"
                required
                className="flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                defaultValue=""
              >
                <option value="" disabled>
                  Escolha uma igreja
                </option>
                {(churches ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome} — {c.bairro}, {c.cidade}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" className="w-full">
              Confirmar
            </Button>
          </form>
          <form action={signOut}>
            <Button type="submit" variant="ghost" className="w-full">
              Sair
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}