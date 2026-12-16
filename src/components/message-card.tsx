import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { VisibleMessage } from "@/lib/types/messages";

type MessageCardProps = {
  message: VisibleMessage;
  isAdmin: boolean;
};

export function MessageCard({ message, isAdmin }: MessageCardProps) {
  return (
    <Link
      href={`/mensagens/${message.id}`}
      className="block rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-base font-semibold text-foreground">
          {message.title || message.summary}
        </h2>
        <div className="flex flex-wrap gap-1">
          {message.is_mine || isAdmin ? (
            <Badge variant={message.is_public ? "public" : "private"}>
              {message.is_public ? "Pública" : "Privada"}
            </Badge>
          ) : (
            <Badge variant="community">Mensagem da comunidade</Badge>
          )}
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{message.reference}</p>
      <p className="mt-1 line-clamp-2 text-sm text-foreground">{message.summary}</p>
    </Link>
  );
}