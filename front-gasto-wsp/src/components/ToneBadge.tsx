import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type Tone = "success" | "danger" | "info" | "warning" | "violet" | "neutral";

const TONES: Record<Tone, string> = {
  success: "bg-success/12 text-success border-success/25",
  danger: "bg-destructive/10 text-destructive border-destructive/25",
  info: "bg-info/12 text-info border-info/25",
  warning: "bg-warning/15 text-amber-700 border-warning/30 dark:text-warning",
  violet: "bg-violet-500/12 text-violet-700 border-violet-500/25 dark:text-violet-300",
  neutral: "bg-muted text-muted-foreground border-border",
};

interface ToneBadgeProps {
  tone: Tone;
  children: ReactNode;
}

export const ToneBadge = ({ tone, children }: ToneBadgeProps) => (
  <Badge variant="outline" className={cn("font-medium", TONES[tone])}>
    {children}
  </Badge>
);
