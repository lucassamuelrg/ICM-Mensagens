"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type MessageSearchProps = {
  defaultQuery?: string;
  popularKeywords: { keyword: string; total: number }[];
};

export function MessageSearch({
  defaultQuery = "",
  popularKeywords,
}: MessageSearchProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const q = String(fd.get("q") ?? "").trim();
    const params = new URLSearchParams(searchParams.toString());
    if (q) params.set("q", q);
    else params.delete("q");
    params.delete("page");
    startTransition(() => {
      router.push(`/?${params.toString()}`);
    });
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onSubmit} className="flex gap-2">
        <Input
          name="q"
          defaultValue={defaultQuery}
          placeholder="Buscar por tema, palavra-chave ou texto da mensagem"
          aria-label="Buscar mensagens"
        />
        <Button type="submit" disabled={pending}>
          Buscar
        </Button>
      </form>
      {!defaultQuery && popularKeywords.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {popularKeywords.map((k) => (
            <Link
              key={k.keyword}
              href={`/?q=${encodeURIComponent(k.keyword)}`}
              className="rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary"
            >
              {k.keyword}
            </Link>
          ))}
        </div>
      ) : null}
      {defaultQuery ? (
        <Button variant="ghost" size="sm" asChild>
          <Link href="/">Limpar filtros</Link>
        </Button>
      ) : null}
    </div>
  );
}