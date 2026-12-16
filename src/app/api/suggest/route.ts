import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { BIBLE_BOOKS } from "@/lib/bible/books";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim().toLowerCase();
  if (!q || q.length < 2) {
    return NextResponse.json({ items: [] });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ items: [] }, { status: 401 });
  }

  const { data: keywords } = await supabase.rpc("top_keywords");
  const keywordHits = (keywords ?? [])
    .filter((k: { keyword: string }) =>
      k.keyword.toLowerCase().startsWith(q)
    )
    .slice(0, 4)
    .map((k: { keyword: string }) => ({
      type: "keyword",
      label: k.keyword,
      value: k.keyword,
    }));

  const { data: themes } = await supabase
    .from("themes")
    .select("name, slug")
    .eq("is_active", true)
    .ilike("name", `${q}%`)
    .limit(4);

  const themeHits =
    themes?.map((t) => ({
      type: "theme",
      label: t.name,
      value: t.slug,
    })) ?? [];

  const bookHits = BIBLE_BOOKS.filter((b) =>
    b.name.toLowerCase().includes(q)
  )
    .slice(0, 4)
    .map((b) => ({
      type: "book",
      label: b.name,
      value: b.id,
    }));

  const items = [...keywordHits, ...themeHits, ...bookHits].slice(0, 8);
  return NextResponse.json({ items });
}