"use client";

import { useMemo, useState } from "react";
import { BIBLE_BOOKS } from "@/lib/bible/books";
import {
  formatReference,
  getVerseText,
  verseCountForChapter,
} from "@/lib/bible/text";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type VerseSelection = {
  bookId: string;
  bookName: string;
  chapter: number;
  verses: number[];
  reference: string;
  referenceVerseStart: number;
  referenceVerseEnd: number | null;
};

type VersePickerProps = {
  onChange: (value: VerseSelection | null) => void;
};

export function VersePicker({ onChange }: VersePickerProps) {
  const [bookId, setBookId] = useState("joao");
  const [chapter, setChapter] = useState(3);
  const [selected, setSelected] = useState<number[]>([]);
  const [anchor, setAnchor] = useState<number | null>(null);

  const book = BIBLE_BOOKS.find((b) => b.id === bookId)!;
  const verseTotal = verseCountForChapter(bookId, chapter);

  const preview = useMemo(() => {
    if (selected.length === 0) return "";
    return selected
      .sort((a, b) => a - b)
      .map((v) => getVerseText(bookId, chapter, v))
      .filter(Boolean)
      .join(" ");
  }, [selected, bookId, chapter]);

  function emit(nextVerses: number[]) {
    setSelected(nextVerses);
    if (nextVerses.length === 0) {
      onChange(null);
      return;
    }
    const ref = formatReference(book, chapter, nextVerses);
    onChange({
      bookId,
      bookName: book.name,
      chapter,
      verses: nextVerses,
      reference: ref.display,
      referenceVerseStart: ref.start,
      referenceVerseEnd: ref.end,
    });
  }

  function toggleVerse(verse: number, extend: boolean) {
    if (extend && anchor != null) {
      const [a, b] = anchor < verse ? [anchor, verse] : [verse, anchor];
      const range = Array.from({ length: b - a + 1 }, (_, i) => a + i);
      emit(range);
      return;
    }
    if (extend) {
      const next = selected.includes(verse)
        ? selected.filter((v) => v !== verse)
        : [...selected, verse];
      emit(next);
      return;
    }
    setAnchor(verse);
    emit([verse]);
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/40 p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="book">Livro</Label>
          <select
            id="book"
            className="flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
            value={bookId}
            onChange={(e) => {
              setBookId(e.target.value);
              setChapter(1);
              setSelected([]);
              onChange(null);
            }}
          >
            {BIBLE_BOOKS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="chapter">Capítulo</Label>
          <select
            id="chapter"
            className="flex h-10 w-full rounded-lg border border-border bg-card px-3 text-sm"
            value={chapter}
            onChange={(e) => {
              setChapter(Number(e.target.value));
              setSelected([]);
              onChange(null);
            }}
          >
            {Array.from({ length: book.chapters }, (_, i) => i + 1).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <Label>Versículos</Label>
        <p className="mb-2 text-xs text-muted-foreground">
          Clique para selecionar; Ctrl ou Cmd + clique para múltiplos; segundo
          clique define um intervalo contíguo.
        </p>
        <div
          className="grid grid-cols-6 gap-1 sm:grid-cols-10"
          role="listbox"
          aria-label="Versículos"
        >
          {Array.from({ length: verseTotal }, (_, i) => i + 1).map((v) => {
            const active = selected.includes(v);
            return (
              <button
                key={v}
                type="button"
                role="option"
                aria-selected={active}
                className={cn(
                  "h-9 rounded-md border text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card hover:bg-muted"
                )}
                onClick={(e) => toggleVerse(v, e.metaKey || e.ctrlKey)}
              >
                {v}
              </button>
            );
          })}
        </div>
      </div>
      {preview ? (
        <p className="rounded-lg bg-card p-3 text-sm text-foreground">{preview}</p>
      ) : (
        <p className="text-sm text-muted-foreground">
          Selecione ao menos um versículo. O texto de demonstração inclui João
          3; demais capítulos exigem o pacote completo de versículos (veja o
          README).
        </p>
      )}
    </div>
  );
}