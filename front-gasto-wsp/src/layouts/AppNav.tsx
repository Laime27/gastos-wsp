import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./navigation";

interface AppNavProps {
  onNavigate?: () => void;
}

export const AppNav = ({ onNavigate }: AppNavProps) => (
  <nav aria-label="Principal" className="grid gap-1">
    {NAV_ITEMS.map((item) => (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.to === "/"}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
            isActive && "bg-sidebar-primary text-sidebar-primary-foreground shadow-sm hover:bg-sidebar-primary hover:text-sidebar-primary-foreground",
          )
        }
      >
        <item.icon className="size-4" />
        {item.label}
      </NavLink>
    ))}
  </nav>
);
