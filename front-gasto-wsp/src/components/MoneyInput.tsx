import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";

export const MoneyInput = (props: ComponentProps<typeof Input>) => (
  <div className="relative">
    <span className="absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">
      S/
    </span>
    <Input inputMode="decimal" placeholder="0.00" className="pl-8" {...props} />
  </div>
);
