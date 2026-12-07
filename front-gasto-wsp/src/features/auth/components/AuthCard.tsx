import { Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface AuthCardProps {
  title: string;
  description: string;
  footer: ReactNode;
  children: ReactNode;
}

export const AuthCard = ({ title, description, footer, children }: AuthCardProps) => (
  <div className="flex min-h-svh items-center justify-center bg-linear-to-br from-emerald-50 via-teal-50 to-cyan-100 p-4 dark:from-slate-950 dark:via-teal-950 dark:to-slate-900">
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="flex items-center justify-center gap-2 text-lg font-semibold">
        <span className="flex size-9 items-center justify-center rounded-lg bg-linear-to-br from-emerald-400 to-teal-600 text-white shadow-sm">
          <Wallet className="size-5" />
        </span>
        Gastos WSP
      </div>
      <Card className="shadow-xl shadow-teal-900/10">
        <CardHeader>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">{footer}</CardFooter>
      </Card>
    </div>
  </div>
);
