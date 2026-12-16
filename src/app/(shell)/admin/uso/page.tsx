import { createClient } from "@/lib/supabase/server";

export default async function AdminUsoPage() {
  const supabase = await createClient();
  const from = new Date();
  from.setMonth(from.getMonth() - 6);
  const fromStr = from.toISOString().slice(0, 10);
  const toStr = new Date().toISOString().slice(0, 10);

  const { data: byChurch } = await supabase.rpc("usage_by_church", {
    p_from: fromStr,
    p_to: toStr,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Uso por igreja</h1>
      <p className="text-sm text-muted-foreground">
        Últimos 6 meses — apenas registros ativos (sem cancelamento).
      </p>
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50">
            <tr>
              <th className="p-3">Igreja</th>
              <th className="p-3">Total de usos</th>
            </tr>
          </thead>
          <tbody>
            {(byChurch ?? []).map(
              (row: { church_id: string; church_name: string; total: number }) => (
                <tr key={row.church_id} className="border-b border-border">
                  <td className="p-3">{row.church_name}</td>
                  <td className="p-3">{row.total}</td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}