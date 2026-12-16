import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserProfile } from "@/lib/profile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDatePtBr, todayInSaoPaulo } from "@/lib/date";
import {
  registerMessageUsage,
  reportMessage,
  toggleMessageVisibilityAction,
} from "@/app/actions/messages";
import type { MessageForAdmin } from "@/lib/types/messages";

type PageProps = { params: Promise<{ id: string }> };

export default async function MensagemPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const profile = user ? await getUserProfile(supabase, user.id) : null;
  const isAdmin = profile?.is_admin ?? false;

  const { data: message } = await supabase
    .from("messages_visible")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!message) notFound();

  const msg = message as MessageForAdmin;

  const { count: usageCount } = await supabase
    .from("message_usages")
    .select("*", { count: "exact", head: true })
    .eq("message_id", id)
    .is("cancelled_at", null);

  const { data: churches } = await supabase
    .from("igrejas")
    .select("id, nome")
    .eq("ativo", true)
    .order("nome");

  const { data: themeRows } = await supabase
    .from("message_themes")
    .select("themes(name)")
    .eq("message_id", id);

  const themeNames = (themeRows ?? [])
    .map((r) => {
      const t = r.themes as unknown;
      if (t && typeof t === "object" && "name" in t) {
        return String((t as { name: string }).name);
      }
      return null;
    })
    .filter((n): n is string => Boolean(n));

  let authorBlock = null;
  if (isAdmin && msg.author_id) {
    const { data: author } = await supabase
      .from("users")
      .select("full_name, email")
      .eq("id", msg.author_id)
      .single();
    if (author) {
      authorBlock = (
        <p className="text-sm text-muted-foreground">
          Autor: {author.full_name ?? author.email} ({author.email})
        </p>
      );
    }
  }

  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {(msg.is_mine || isAdmin) && (
              <Badge variant={msg.is_public ? "public" : "private"}>
                {msg.is_public ? "Pública" : "Privada"}
              </Badge>
            )}
            {!msg.is_mine && !isAdmin && (
              <Badge variant="community">Mensagem da comunidade</Badge>
            )}
            {themeNames.map((name) => (
              <Badge key={name} variant="theme">
                {name}
              </Badge>
            ))}
          </div>
          <h1 className="text-2xl font-semibold">
            {msg.title || msg.summary}
          </h1>
          <p className="text-sm text-muted-foreground">{msg.reference}</p>
          {usageCount != null && usageCount > 0 ? (
            <p className="text-sm text-primary">Usada {usageCount} vezes</p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          {msg.can_change_visibility ? (
            <form action={toggleMessageVisibilityAction}>
              <input type="hidden" name="messageId" value={id} />
              <Button type="submit" variant="secondary" size="sm">
                {msg.is_public ? "Tornar privada" : "Tornar pública"}
              </Button>
            </form>
          ) : null}
          {msg.can_edit ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/mensagens/${id}/editar`}>Editar</Link>
            </Button>
          ) : null}
        </div>
      </div>

      {!msg.is_mine ? (
        <details className="rounded-lg border border-border bg-card p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Reportar mensagem
          </summary>
          <form action={reportMessage} className="mt-3 space-y-2">
            <input type="hidden" name="messageId" value={id} />
            <label className="text-sm" htmlFor="reason">
              Por que você está reportando esta mensagem?
            </label>
            <textarea
              id="reason"
              name="reason"
              minLength={10}
              maxLength={2000}
              required
              className="min-h-[100px] w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
            />
            <Button type="submit" size="sm">
              Enviar denúncia
            </Button>
          </form>
        </details>
      ) : null}

      {authorBlock}

      <section className="whitespace-pre-wrap rounded-xl border border-border bg-card p-6 text-foreground">
        {msg.body}
      </section>

      <section className="rounded-xl border border-border bg-muted/30 p-4">
        <h2 className="font-medium">Marcar uso</h2>
        <form
          action={registerMessageUsage}
          className="mt-3 grid gap-3 sm:grid-cols-2"
        >
          <input type="hidden" name="messageId" value={id} />
          <div>
            <label className="text-sm" htmlFor="churchId">
              Igreja
            </label>
            <select
              id="churchId"
              name="churchId"
              required
              defaultValue={profile?.church_id ?? ""}
              className="mt-1 flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
            >
              {(churches ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm" htmlFor="usedOn">
              Data de uso
            </label>
            <input
              id="usedOn"
              name="usedOn"
              type="date"
              required
              max={todayInSaoPaulo()}
              defaultValue={todayInSaoPaulo()}
              className="mt-1 flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-sm" htmlFor="note">
              Observação
            </label>
            <textarea
              id="note"
              name="note"
              maxLength={500}
              placeholder="Ex.: culto da manhã, EBD, encontro de jovens"
              className="mt-1 min-h-[80px] w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
            />
          </div>
          <Button type="submit" variant="secondary">
            Registrar uso
          </Button>
        </form>
      </section>

      {msg.preached_at ? (
        <p className="text-sm text-muted-foreground">
          Pregação: {formatDatePtBr(msg.preached_at)}
        </p>
      ) : null}
    </article>
  );
}