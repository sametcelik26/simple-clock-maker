import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: "ok" | "error" | "warning" | "loading";
  label: string;
}

const config = {
  ok: { dot: "bg-[hsl(var(--success))]", text: "text-[hsl(var(--success))]", bg: "bg-[hsl(var(--success))]/10" },
  error: { dot: "bg-destructive", text: "text-destructive", bg: "bg-destructive/10" },
  warning: { dot: "bg-[hsl(var(--warning))]", text: "text-[hsl(var(--warning))]", bg: "bg-[hsl(var(--warning))]/10" },
  loading: { dot: "bg-muted-foreground animate-pulse", text: "text-muted-foreground", bg: "bg-muted" },
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const c = config[status];
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium", c.bg, c.text)}>
      <span className={cn("h-2 w-2 rounded-full", c.dot)} />
      {label}
    </span>
  );
}
