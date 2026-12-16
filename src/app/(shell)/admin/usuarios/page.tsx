import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  approveUserAction,
  blockUserAction,
  saveUserChurchAction,
  toggleUserAdminAction,
} from "@/app/actions/admin";
import { formatDateTimePtBr } from "@/lib/date";

export default async function AdminUsuariosPage() {
  const supabase = await createClient();
  const { data: users } = await supabase
    .from("users")
    .select("*")
    .order("requested_at", { ascending: false });

  const { data: churches } = await supabase
    .from("igrejas")
    .select("id, nome")
    .order("nome");

  const semIgreja =
    users?.filter((u) => u.status === "approved" && !u.church_id).length ?? 0;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Usuários</h1>
        <p className="text-sm text-warning">
          {semIgreja} aprovado(s) sem igreja
        </p>
      </div>
      <UsersTable users={users ?? []} churches={churches ?? []} />
    </div>
  );
}

type UserRow = {
  id: string;
  email: string;
  full_name: string | null;
  is_admin: boolean;
  status: string;
  church_id: string | null;
  requested_at: string;
};

function UsersTable({
  users,
  churches,
}: {
  users: UserRow[];
  churches: { id: string; nome: string }[];
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full min-w-[800px] text-left text-sm">
        <thead className="border-b border-border bg-muted/50">
          <tr>
            <th className="p-3">E-mail</th>
            <th className="p-3">Nome</th>
            <th className="p-3">Igreja</th>
            <th className="p-3">Admin</th>
            <th className="p-3">Status</th>
            <th className="p-3">Solicitado em</th>
            <th className="p-3">Ações</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b border-border last:border-0">
              <td className="p-3">{u.email}</td>
              <td className="p-3">{u.full_name ?? "—"}</td>
              <td className="p-3">
                <form action={saveUserChurchAction} className="flex items-center gap-2">
                  <input type="hidden" name="userId" value={u.id} />
                  <select
                    name="churchId"
                    defaultValue={u.church_id ?? ""}
                    className={`h-9 rounded-md border border-border bg-card px-2 text-xs ${!u.church_id ? "text-warning" : ""}`}
                  >
                    <option value="">sem igreja</option>
                    {churches.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                  <Button type="submit" size="sm" variant="ghost">
                    Salvar
                  </Button>
                </form>
              </td>
              <td className="p-3">
                <form action={toggleUserAdminAction}>
                  <input type="hidden" name="userId" value={u.id} />
                  <input
                    type="hidden"
                    name="isAdmin"
                    value={u.is_admin ? "true" : "false"}
                  />
                  <Button type="submit" size="sm" variant="outline">
                    {u.is_admin ? "Sim" : "Não"}
                  </Button>
                </form>
              </td>
              <td className="p-3">{u.status}</td>
              <td className="p-3">{formatDateTimePtBr(u.requested_at)}</td>
              <td className="p-3">
                <div className="flex flex-wrap gap-1">
                  {u.status !== "approved" ? (
                    <form action={approveUserAction}>
                      <input type="hidden" name="userId" value={u.id} />
                      <Button type="submit" size="sm">
                        Aprovar
                      </Button>
                    </form>
                  ) : null}
                  {u.status !== "blocked" ? (
                    <form action={blockUserAction}>
                      <input type="hidden" name="userId" value={u.id} />
                      <Button type="submit" size="sm" variant="destructive">
                        Bloquear
                      </Button>
                    </form>
                  ) : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}