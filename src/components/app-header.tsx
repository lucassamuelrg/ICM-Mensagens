import Link from "next/link";
import { AppLogo } from "@/components/app-logo";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/actions/auth";

type AppHeaderProps = {
  isAdmin?: boolean;
  openReports?: number;
};

export function AppHeader({ isAdmin = false, openReports = 0 }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/" className="min-w-0 shrink">
          <AppLogo size="sm" />
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/mensagens/nova"
            className="rounded-lg px-3 py-2 text-foreground hover:bg-muted"
          >
            Nova mensagem
          </Link>
          {isAdmin ? (
            <Link
              href="/admin/usuarios"
              className="rounded-lg px-3 py-2 text-foreground hover:bg-muted"
            >
              Admin
              {openReports > 0 ? (
                <span className="ml-1 rounded-full bg-warning/20 px-1.5 text-xs text-warning">
                  {openReports}
                </span>
              ) : null}
            </Link>
          ) : null}
          <form action={signOut}>
            <Button type="submit" variant="ghost" size="sm">
              Sair
            </Button>
          </form>
        </nav>
      </div>
    </header>
  );
}