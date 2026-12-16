"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("is_admin, status")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin || profile.status !== "approved") {
    redirect("/");
  }
  return supabase;
}

export async function approveUserAction(formData: FormData) {
  await updateUserStatus(String(formData.get("userId")), "approved");
}

export async function blockUserAction(formData: FormData) {
  await updateUserStatus(String(formData.get("userId")), "blocked");
}

export async function toggleUserAdminAction(formData: FormData) {
  const userId = String(formData.get("userId"));
  const isAdmin = formData.get("isAdmin") === "true";
  await updateUserAdmin(userId, !isAdmin);
}

export async function saveUserChurchAction(formData: FormData) {
  const userId = String(formData.get("userId"));
  const churchId = formData.get("churchId");
  await updateUserChurch(
    userId,
    churchId ? String(churchId) : null
  );
}

async function updateUserStatus(userId: string, status: "approved" | "blocked" | "pending") {
  const supabase = await requireAdmin();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const patch: Record<string, unknown> = { status };
  if (status === "approved") {
    patch.approved_at = new Date().toISOString();
    patch.approved_by = user?.id;
  }

  await supabase.from("users").update(patch).eq("id", userId);
  revalidatePath("/admin/usuarios");
}

export async function updateUserAdmin(userId: string, isAdmin: boolean) {
  const supabase = await requireAdmin();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user?.id === userId) return;
  await supabase.from("users").update({ is_admin: isAdmin }).eq("id", userId);
  revalidatePath("/admin/usuarios");
}

export async function updateUserChurch(userId: string, churchId: string | null) {
  const supabase = await requireAdmin();
  await supabase
    .from("users")
    .update({ church_id: churchId })
    .eq("id", userId);
  revalidatePath("/admin/usuarios");
}

const churchSchema = z.object({
  nome: z.string().min(2),
  bairro: z.string().min(2),
  cidade: z.string().default("Belo Horizonte"),
  uf: z.string().length(2).default("MG"),
  ativo: z.boolean(),
});

export async function saveChurch(formData: FormData) {
  const supabase = await requireAdmin();
  const id = formData.get("id");
  const parsed = churchSchema.safeParse({
    nome: formData.get("nome"),
    bairro: formData.get("bairro"),
    cidade: formData.get("cidade") || "Belo Horizonte",
    uf: formData.get("uf") || "MG",
    ativo: formData.get("ativo") === "on",
  });
  if (!parsed.success) return;

  if (id) {
    await supabase.from("igrejas").update(parsed.data).eq("id", String(id));
  } else {
    await supabase.from("igrejas").insert(parsed.data);
  }
  revalidatePath("/admin/igrejas");
}

const themeSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
  is_active: z.boolean(),
});

export async function saveTheme(formData: FormData) {
  const supabase = await requireAdmin();
  const id = formData.get("id");
  const parsed = themeSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    is_active: formData.get("is_active") === "on",
  });
  if (!parsed.success) return;

  if (id) {
    await supabase.from("themes").update(parsed.data).eq("id", String(id));
  } else {
    await supabase.from("themes").insert(parsed.data);
  }
  revalidatePath("/admin/temas");
}

export async function setReportStatusAction(formData: FormData) {
  const reportId = String(formData.get("reportId"));
  const status = String(formData.get("status")) as
    | "open"
    | "reviewing"
    | "resolved"
    | "dismissed";
  await updateReportStatus(reportId, status);
}

export async function updateReportStatus(
  reportId: string,
  status: "open" | "reviewing" | "resolved" | "dismissed",
  resolutionNote?: string
) {
  const supabase = await requireAdmin();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: report } = await supabase
    .from("reports")
    .update({
      status,
      resolution_note: resolutionNote ?? null,
      resolved_by: status === "resolved" || status === "dismissed" ? user?.id : null,
      resolved_at:
        status === "resolved" || status === "dismissed"
          ? new Date().toISOString()
          : null,
    })
    .eq("id", reportId)
    .select("message_id")
    .single();

  if (report && (status === "resolved" || status === "dismissed")) {
    await supabase.from("notifications").insert({
      type: "report_resolved",
      report_id: reportId,
      message_id: report.message_id,
      title: "Denúncia atualizada",
      body: resolutionNote ?? null,
    });
  }

  revalidatePath("/admin/denuncias");
}