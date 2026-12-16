import joao from "@/data/bible/joao.json";
import type { BibleBook } from "@/lib/bible/books";
import { getBookById } from "@/lib/bible/books";

const BOOK_TEXT: Record<string, Record<string, Record<string, string>>> = {
  joao: joao as Record<string, Record<string, string>>,
};

export function verseCountForChapter(bookId: string, chapter: number): number {
  const book = BOOK_TEXT[bookId];
  if (!book) return 40;
  const ch = book[String(chapter)];
  if (!ch) return 40;
  return Math.max(...Object.keys(ch).map(Number), 1);
}

export function getVerseText(
  bookId: string,
  chapter: number,
  verse: number
): string | null {
  return BOOK_TEXT[bookId]?.[String(chapter)]?.[String(verse)] ?? null;
}

export function formatReference(
  book: BibleBook,
  chapter: number,
  verses: number[]
): { display: string; start: number; end: number | null } {
  const sorted = [...new Set(verses)].sort((a, b) => a - b);
  if (sorted.length === 0) {
    throw new Error("Nenhum versículo selecionado");
  }
  const start = sorted[0];
  const segments: string[] = [];
  let runStart = sorted[0];
  let prev = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i];
      continue;
    }
    segments.push(runStart === prev ? `${runStart}` : `${runStart}-${prev}`);
    runStart = sorted[i];
    prev = sorted[i];
  }
  segments.push(runStart === prev ? `${runStart}` : `${runStart}-${prev}`);
  const end = sorted[sorted.length - 1];
  return {
    display: `${book.name} ${chapter}:${segments.join(",")}`,
    start,
    end: start === end ? null : end,
  };
}

export function bookName(bookId: string): string {
  return getBookById(bookId)?.name ?? bookId;
}