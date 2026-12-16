import { AppLogo } from "@/components/app-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { signInWithGoogle } from "@/app/actions/auth";

type LoginPageProps = {
  searchParams: Promise<{ erro?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { erro } = await searchParams;

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="items-center text-center">
          <AppLogo size="lg" className="flex-col gap-4" />
          <CardTitle className="sr-only">Entrar</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-center text-sm text-muted-foreground">
            Acesse com sua conta Google. O primeiro acesso precisa de aprovação
            do administrador.
          </p>
          {erro ? (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
              Não foi possível entrar. Tente novamente.
            </p>
          ) : null}
          <form action={signInWithGoogle}>
            <Button type="submit" className="w-full" size="lg">
              Entrar com Google
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}