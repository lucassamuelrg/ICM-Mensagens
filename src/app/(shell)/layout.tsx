import { createClient } from "@/lib/supabase/server";
import { getUserProfile } from "@/lib/profile";
import { AppHeader } from "@/components/app-header";

export default async function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isAdmin = false;
  let openReports = 0;

  if (user) {
    const profile = await getUserProfile(supabase, user.id);
    isAdmin = profile?.is_admin ?? false;
    if (isAdmin) {
      const { count } = await supabase
        .from("reports")
        .select("*", { count: "exact", head: true })
        .eq("status", "open");
      openReports = count ?? 0;
    }
  }

  return (
    <div className="min-h-dvh bg-background">
      <AppHeader isAdmin={isAdmin} openReports={openReports} />
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}