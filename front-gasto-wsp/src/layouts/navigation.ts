import { ArrowLeftRight, Home, QrCode, Tags, UserRound, Wallet, type LucideIcon } from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Inicio", icon: Home },
  { to: "/transactions", label: "Movimientos", icon: ArrowLeftRight },
  { to: "/accounts", label: "Cuentas", icon: Wallet },
  { to: "/categories", label: "Categorías", icon: Tags },
  { to: "/bot", label: "Conectar bot", icon: QrCode },
  { to: "/profile", label: "Mi perfil", icon: UserRound },
];
