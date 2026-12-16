"use client";

import { useState } from "react";
import { VersePicker, type VerseSelection } from "@/components/verse-picker";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { createMessage } from "@/app/actions/messages";

type ThemeOption = { id: string; name: string };

type MessageFormProps = {
  themes: ThemeOption[];
};

export function MessageForm({ themes }: MessageFormProps) {
  const [verse, setVerse] = useState<VerseSelection | null>(null);
  const [keywords, setKeywords] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  return (
    <form action={createMessage} className="space-y-6">
      <VisibilitySwitch isPublic={isPublic} setIsPublic={setIsPublic} />

      <VersePicker onChange={setVerse} />

      <input type="hidden" name="reference" value={verse?.reference ?? ""} />
      <input type="hidden" name="referenceBook" value={verse?.bookId ?? ""} />
      <input
        type="hidden"
        name="referenceBookName"
        value={verse?.bookName ?? ""}
      />
      <input
        type="hidden"
        name="referenceChapter"
        value={verse?.chapter ?? ""}
      />
      <input
        type="hidden"
        name="referenceVerseStart"
        value={verse?.referenceVerseStart ?? ""}
      />
      <input
        type="hidden"
        name="referenceVerseEnd"
        value={verse?.referenceVerseEnd ?? ""}
      />
      <input
        type="hidden"
        name="versesJson"
        value={JSON.stringify(
          (verse?.verses ?? []).map((v) => ({
            bookId: verse?.bookId,
            chapter: verse?.chapter,
            verse: v,
          }))
        )}
      />

      <div className="space-y-2">
        <Label htmlFor="summary">Sentido principal</Label>
        <Input id="summary" name="summary" maxLength={120} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="title">Título</Label>
        <Input id="title" name="title" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">Mensagem</Label>
        <Textarea id="body" name="body" required rows={12} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="keywords">Palavras-chave</Label>
        <Input
          id="keywords"
          name="keywords"
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder="transformação, renovo, perdão"
        />
        <p className="text-xs text-muted-foreground">
          Use termos curtos e específicos (ex.: transformação, renovo, perdão).
          Eles alimentam a busca.
        </p>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Temas</legend>
        <div className="flex flex-wrap gap-2">
          {themes.map((t) => (
            <label
              key={t.id}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-sm text-primary has-[:checked]:ring-2 has-[:checked]:ring-accent"
            >
              <input type="checkbox" name="themeIds" value={t.id} className="sr-only" />
              {t.name}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="space-y-2">
        <Label htmlFor="preachedAt">Data da pregação</Label>
        <Input id="preachedAt" name="preachedAt" type="date" />
      </div>

      {!verse ? (
        <p className="text-sm text-destructive" role="alert">
          Selecione a referência bíblica antes de salvar.
        </p>
      ) : null}

      <Button type="submit" disabled={!verse}>
        Salvar mensagem
      </Button>
    </form>
  );
}

function VisibilitySwitch({
  isPublic,
  setIsPublic,
}: {
  isPublic: boolean;
  setIsPublic: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4">
      <div>
        <p className="font-medium text-foreground">Mensagem pública</p>
        <p className="text-sm text-muted-foreground">
          {isPublic
            ? "Outros usuários aprovados podem ler esta mensagem. Seu nome continua oculto."
            : "Só você e os administradores podem ver esta mensagem."}
        </p>
      </div>
      <label className="inline-flex items-center gap-2">
        <input
          type="checkbox"
          name="isPublic"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="h-5 w-5 accent-primary"
        />
        <span className="sr-only">Mensagem pública</span>
      </label>
    </div>
  );
}