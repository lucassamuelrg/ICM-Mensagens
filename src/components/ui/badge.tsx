import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        theme: "bg-primary-soft text-primary",
        community: "bg-muted text-muted-foreground",
        public: "bg-primary-soft text-primary",
        private: "bg-muted text-muted-foreground",
        warning: "bg-warning/15 text-warning",
        accent: "bg-accent/30 text-foreground",
        resolved: "bg-primary-soft text-primary",
        dismissed: "bg-muted text-muted-foreground",
      },
    },
    defaultVariants: { variant: "theme" },
  }
);

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof badgeVariants>) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}