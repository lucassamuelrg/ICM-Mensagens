import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserProfile } from "@/lib/profile";

const links = [
  { href: "/admin/usuarios", label: "Usuários" },
  { href: "/admin/igrejas", label: "Igrejas" },
  { href: "/admin/temas", label: "Temas" },
  { href: "/admin/denuncias", label: "Denúncias" },
  { href: "/admin/uso", label: "Uso por igreja" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const profile = await getUserProfile(supabase, user.id);
  if (!profile?.is_admin) redirect("/");

  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap gap-2 border-b border-border pb-4">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-lg px-3 py-2 text-sm text-foreground hover:bg-muted"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}