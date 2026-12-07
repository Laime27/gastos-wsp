import { Menu } from "lucide-react";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AppBrand } from "./AppBrand";
import { AppNav } from "./AppNav";
import { UserMenu } from "./UserMenu";

export const DashboardLayout = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-svh bg-background md:grid md:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 hidden h-svh flex-col gap-8 bg-sidebar p-4 text-sidebar-foreground md:flex">
        <div className="px-2 pt-2 text-white">
          <AppBrand />
        </div>
        <AppNav />
        <p className="mt-auto rounded-lg bg-sidebar-accent p-3 text-xs text-sidebar-foreground/80">
          Anota tus gastos también desde WhatsApp escribiéndole al bot.
        </p>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-2 border-b bg-card/80 px-4 backdrop-blur">
          <div className="flex items-center gap-2 md:hidden">
            <Button variant="ghost" size="icon" aria-label="Abrir menú" onClick={() => setIsMenuOpen(true)}>
              <Menu />
            </Button>
            <AppBrand />
          </div>
          <div className="ml-auto">
            <UserMenu />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
      <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
        <SheetContent side="left" className="w-64 border-sidebar-border bg-sidebar p-4 text-sidebar-foreground">
          <SheetHeader className="p-0">
            <SheetTitle className="text-white">
              <AppBrand />
            </SheetTitle>
          </SheetHeader>
          <AppNav onNavigate={() => setIsMenuOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
};
