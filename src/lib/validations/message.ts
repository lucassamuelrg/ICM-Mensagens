import { z } from "zod";

export const messageFormSchema = z.object({
  isPublic: z.boolean(),
  summary: z.string().trim().min(1, "Informe o sentido principal.").max(120),
  title: z.string().trim().max(200).optional().or(z.literal("")),
  body: z.string().trim().min(1, "Informe a mensagem."),
  keywords: z
    .array(z.string().trim().min(1).max(40))
    .max(12, "Máximo de 12 palavras-chave.")
    .refine((arr) => new Set(arr.map((k) => k.toLowerCase())).size === arr.length, {
      message: "Palavras-chave duplicadas.",
    }),
  themeIds: z.array(z.string().uuid()).min(1, "Selecione ao menos um tema."),
  preachedAt: z.string().optional().or(z.literal("")),
  reference: z.string().min(1),
  referenceBook: z.string().min(1),
  referenceBookName: z.string().min(1),
  referenceChapter: z.coerce.number().int().positive(),
  referenceVerseStart: z.coerce.number().int().positive(),
  referenceVerseEnd: z.coerce.number().int().positive().nullable().optional(),
  verses: z.array(
    z.object({
      bookId: z.string(),
      chapter: z.number().int(),
      verse: z.number().int(),
    })
  ),
});

export type MessageFormValues = z.infer<typeof messageFormSchema>;