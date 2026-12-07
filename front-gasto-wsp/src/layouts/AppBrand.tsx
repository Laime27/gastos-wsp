import { Wallet } from "lucide-react";
import { Link } from "react-router-dom";

export const AppBrand = () => (
  <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
    <span className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-emerald-400 to-teal-600 text-white shadow-sm">
      <Wallet className="size-4" />
    </span>
    Gastos WSP
  </Link>
);
