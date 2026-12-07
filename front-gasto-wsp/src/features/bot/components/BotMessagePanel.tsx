import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BotMessagePanelProps {
  icon: LucideIcon;
  title: string;
  tone?: "danger" | "info";
  children: ReactNode;
}

export const BotMessagePanel = ({ icon: Icon, title, tone = "info", children }: BotMessagePanelProps) => (
  <div className="flex flex-col items-center gap-3 py-6 text-center">
    <span
      className={cn(
        "flex size-14 items-center justify-center rounded-full",
        tone === "danger" ? "bg-destructive/10 text-destructive" : "bg-info/12 text-info",
      )}
    >
      <Icon className="size-7" />
    </span>
    <h2 className="text-lg font-semibold">{title}</h2>
    <div className="grid max-w-md gap-2 text-sm text-muted-foreground">{children}</div>
  </div>
);
