import { cn } from "@/lib/utils";

type AppLogoProps = {
  className?: string;
  showName?: boolean;
  size?: "sm" | "md" | "lg";
};

const monogramSizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
};

const nameSizes = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl",
};

export function AppLogo({
  className,
  showName = true,
  size = "md",
}: AppLogoProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground",
          monogramSizes[size]
        )}
        aria-hidden
      >
        ICM
      </span>
      {showName ? (
        <div className="min-w-0">
          <p className={cn("font-semibold leading-tight text-foreground", nameSizes[size])}>
            ICM Mensagens
          </p>
          {size === "lg" ? (
            <p className="text-sm text-muted-foreground">Mensagens Bíblicas</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}