import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserProfile } from "@/lib/profile";
import { AppLogo } from "@/components/app-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { signOut } from "@/app/actions/auth";

export default async function PendentePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getUserProfile(supabase, user.id);
  if (!profile) redirect("/login");

  if (profile.status === "approved" && !profile.church_id) {
    redirect("/selecionar-igreja");
  }
  if (profile.status === "approved" && profile.church_id) {
    redirect("/");
  }

  const message =
    profile.status === "blocked"
      ? "Seu acesso foi bloqueado. Fale com um administrador se precisar de ajuda."
      : "Sua solicitação foi enviada. Aguarde a aprovação do administrador.";

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <AppLogo size="md" />
          <CardTitle className="mt-4 text-xl">Aguardando aprovação</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground">{message}</p>
          <p className="text-sm font-medium text-foreground">{profile.email}</p>
          <form action={signOut}>
            <Button type="submit" variant="outline" className="w-full">
              Sair
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}