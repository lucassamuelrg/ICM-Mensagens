"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const selectChurchSchema = z.object({
  churchId: z.string().uuid(),
});

export async function selectChurch(formData: FormData) {
  const parsed = selectChurchSchema.safeParse({
    churchId: formData.get("churchId"),
  });
  if (!parsed.success) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: church } = await supabase
    .from("igrejas")
    .select("id")
    .eq("id", parsed.data.churchId)
    .eq("ativo", true)
    .maybeSingle();

  if (!church) return;

  const { error } = await supabase
    .from("users")
    .update({ church_id: church.id })
    .eq("id", user.id)
    .is("church_id", null);

  if (error) return;

  revalidatePath("/", "layout");
  redirect("/");
}