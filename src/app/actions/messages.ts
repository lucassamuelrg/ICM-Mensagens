"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { messageFormSchema } from "@/lib/validations/message";
import { todayInSaoPaulo } from "@/lib/date";

export async function createMessage(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const keywords = String(raw.keywords ?? "")
    .split(",")
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);
  const themeIds = formData.getAll("themeIds").map(String);
  const verses = JSON.parse(String(raw.versesJson ?? "[]"));

  const parsed = messageFormSchema.safeParse({
    ...raw,
    isPublic: raw.isPublic === "on" || raw.isPublic === "true",
    keywords,
    themeIds,
    verses,
    referenceVerseEnd:
      raw.referenceVerseEnd === "" || raw.referenceVerseEnd == null
        ? null
        : Number(raw.referenceVerseEnd),
  });

  if (!parsed.success) {
    return;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const v = parsed.data;
  const { data: message, error } = await supabase
    .from("messages")
    .insert({
      author_id: user.id,
      title: v.title || null,
      summary: v.summary,
      body: v.body,
      keywords: v.keywords.map((k) => k.toLowerCase()),
      is_public: v.isPublic,
      reference: v.reference,
      reference_book: v.referenceBook,
      reference_book_name: v.referenceBookName,
      reference_chapter: v.referenceChapter,
      reference_verse_start: v.referenceVerseStart,
      reference_verse_end: v.referenceVerseEnd ?? null,
      preached_at: v.preachedAt || null,
      updated_by: user.id,
    })
    .select("id")
    .single();

  if (error || !message) {
    return;
  }

  await supabase.from("message_verses").insert(
    v.verses.map((verse) => ({
      message_id: message.id,
      book_id: verse.bookId,
      chapter: verse.chapter,
      verse: verse.verse,
    }))
  );

  await supabase.from("message_themes").insert(
    v.themeIds.map((themeId) => ({
      message_id: message.id,
      theme_id: themeId,
    }))
  );

  revalidatePath("/");
  redirect(`/mensagens/${message.id}`);
}

export async function toggleMessageVisibilityAction(formData: FormData) {
  const messageId = String(formData.get("messageId"));
  await toggleMessageVisibility(messageId);
}

async function toggleMessageVisibility(messageId: string) {
  const supabase = await createClient();
  const { data: row } = await supabase
    .from("messages_visible")
    .select("id, is_public, can_change_visibility")
    .eq("id", messageId)
    .maybeSingle();

  if (!row || !row.can_change_visibility) notFound();

  const { error } = await supabase
    .from("messages")
    .update({ is_public: !row.is_public })
    .eq("id", messageId);

  if (error) notFound();
  revalidatePath(`/mensagens/${messageId}`);
  revalidatePath("/");
}

const usageSchema = z.object({
  messageId: z.string().uuid(),
  churchId: z.string().uuid(),
  usedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().max(500).optional(),
});

export async function registerMessageUsage(formData: FormData) {
  const parsed = usageSchema.safeParse({
    messageId: formData.get("messageId"),
    churchId: formData.get("churchId"),
    usedOn: formData.get("usedOn"),
    note: formData.get("note") || undefined,
  });
  if (!parsed.success) return;

  if (parsed.data.usedOn > todayInSaoPaulo()) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("message_usages").insert({
    message_id: parsed.data.messageId,
    user_id: user.id,
    church_id: parsed.data.churchId,
    used_on: parsed.data.usedOn,
    note: parsed.data.note ?? null,
  });

  if (error) return;

  revalidatePath(`/mensagens/${parsed.data.messageId}`);
}

const reportSchema = z.object({
  messageId: z.string().uuid(),
  reason: z.string().trim().min(10).max(2000),
});

const reportRate = new Map<string, number[]>();

export async function reportMessage(formData: FormData) {
  const parsed = reportSchema.safeParse({
    messageId: formData.get("messageId"),
    reason: formData.get("reason"),
  });
  if (!parsed.success) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const hourAgo = Date.now() - 60 * 60 * 1000;
  const key = user.id;
  const attempts = (reportRate.get(key) ?? []).filter((t) => t > hourAgo);
  if (attempts.length >= 5) return;
  reportRate.set(key, [...attempts, Date.now()]);

  const { data: visible } = await supabase
    .from("messages_visible")
    .select("id, is_mine")
    .eq("id", parsed.data.messageId)
    .maybeSingle();

  if (!visible || visible.is_mine) {
    notFound();
  }

  const { error } = await supabase.from("reports").insert({
    message_id: parsed.data.messageId,
    reporter_id: user.id,
    reason: parsed.data.reason,
  });

  if (error) return;

  revalidatePath("/admin/denuncias");
}