import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { setReportStatusAction } from "@/app/actions/admin";
import { formatDateTimePtBr } from "@/lib/date";

const statusLabel: Record<string, string> = {
  open: "Aberta",
  reviewing: "Em análise",
  resolved: "Resolvida",
  dismissed: "Arquivada",
};

export default async function AdminDenunciasPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from("reports").select("*").order("created_at", {
    ascending: false,
  });
  if (status) query = query.eq("status", status);
  const { data: reports } = await query;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Denúncias</h1>
      <DenunciaFilters current={status} />
      <ul className="space-y-3">
        {(reports ?? []).map((r) => (
          <DenunciaItem key={r.id} report={r} />
        ))}
      </ul>
    </div>
  );
}

async function DenunciaItem({
  report: r,
}: {
  report: {
    id: string;
    message_id: string;
    reporter_id: string;
    reason: string;
    status: string;
    created_at: string;
  };
}) {
  const supabase = await createClient();
  const { data: msg } = await supabase
    .from("messages_visible")
    .select("summary, reference")
    .eq("id", r.message_id)
    .maybeSingle();
  const { data: reporter } = await supabase
    .from("users")
    .select("email")
    .eq("id", r.reporter_id)
    .maybeSingle();

  return (
    <li className="space-y-2 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={r.status === "open" ? "warning" : "resolved"}>
          {statusLabel[r.status] ?? r.status}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {formatDateTimePtBr(r.created_at)}
        </span>
      </div>
      <p className="text-sm font-medium">{msg?.summary ?? "Mensagem"}</p>
      <p className="text-xs text-muted-foreground">{msg?.reference}</p>
      <p className="text-sm">{r.reason}</p>
      <p className="text-xs text-muted-foreground">
        Reportado por: {reporter?.email ?? "—"}
      </p>
      <Link href={`/mensagens/${r.message_id}`} className="text-xs text-primary">
        Ver mensagem
      </Link>
      <div className="flex flex-wrap gap-2">
        {(["reviewing", "resolved", "dismissed"] as const).map((s) => (
          <form key={s} action={setReportStatusAction}>
            <input type="hidden" name="reportId" value={r.id} />
            <input type="hidden" name="status" value={s} />
            <Button size="sm" variant={s === "dismissed" ? "ghost" : "outline"} type="submit">
              {statusLabel[s]}
            </Button>
          </form>
        ))}
      </div>
    </li>
  );
}

function DenunciaFilters({ current }: { current?: string }) {
  const items = [
    { v: "", label: "Todas" },
    { v: "open", label: "Abertas" },
    { v: "reviewing", label: "Em análise" },
    { v: "resolved", label: "Resolvidas" },
    { v: "dismissed", label: "Arquivadas" },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((i) => (
        <Link
          key={i.v || "all"}
          href={i.v ? `/admin/denuncias?status=${i.v}` : "/admin/denuncias"}
          className={`rounded-full px-3 py-1 text-xs ${
            current === i.v || (!current && !i.v)
              ? "bg-primary text-primary-foreground"
              : "bg-primary-soft text-primary"
          }`}
        >
          {i.label}
        </Link>
      ))}
    </div>
  );
}