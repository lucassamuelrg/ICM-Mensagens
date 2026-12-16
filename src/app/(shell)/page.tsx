import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getUserProfile } from "@/lib/profile";
import { MessageSearch } from "@/components/message-search";
import { MessageCard } from "@/components/message-card";
import { AppLogo } from "@/components/app-logo";
import { stripAuthorForUser } from "@/lib/types/messages";
import type { MessageForAdmin } from "@/lib/types/messages";

type HomeProps = {
  searchParams: Promise<{ q?: string; page?: string }>;
};

const PAGE_SIZE = 20;

export default async function HomePage({ searchParams }: HomeProps) {
  const { q, page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const profile = user ? await getUserProfile(supabase, user.id) : null;
  const isAdmin = profile?.is_admin ?? false;

  let query = supabase
    .from("messages_visible")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE - 1);

  if (q?.trim()) {
    const term = q.trim().replace(/\s+/g, " & ");
    query = query.textSearch("search_vector", term, {
      type: "websearch",
      config: "portuguese",
    });
  }

  const { data: rows, count } = await query;
  const messages = (rows ?? []).map((row) =>
    stripAuthorForUser(row as MessageForAdmin, isAdmin)
  );

  const { data: popular } = await supabase.rpc("top_keywords");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Mensagens</h1>
          <p className="text-sm text-muted-foreground">
            Busque, leia e registre mensagens bíblicas da comunidade.
          </p>
        </div>
      </div>
      <Suspense fallback={null}>
        <MessageSearch
          defaultQuery={q ?? ""}
          popularKeywords={(popular ?? []) as { keyword: string; total: number }[]}
        />
      </Suspense>
      {messages.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border bg-card py-16 text-center">
          <AppLogo showName={false} />
          <p className="max-w-sm text-sm text-muted-foreground">
            Nenhuma mensagem encontrada. Ajuste a busca ou cadastre a primeira
            mensagem.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id}>
              <MessageCard message={m} isAdmin={isAdmin} />
            </li>
          ))}
        </ul>
      )}
      {count != null && count > PAGE_SIZE ? (
        <p className="text-center text-xs text-muted-foreground">
          Página {currentPage} — {count} resultado(s)
        </p>
      ) : null}
    </div>
  );
}