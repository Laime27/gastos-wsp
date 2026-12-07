import type { ComponentType } from "react";
import type { RouteObject } from "react-router-dom";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { ProtectedRoute } from "./ProtectedRoute";
import { PublicRoute } from "./PublicRoute";

type PageModule = Promise<{ default: ComponentType }>;

const route = (path: string, load: () => PageModule): RouteObject => ({
  path,
  lazy: async () => ({ Component: (await load()).default }),
});

export const routes: RouteObject[] = [
  {
    element: <PublicRoute />,
    children: [
      route("/login", () => import("@/features/auth/pages/LoginPage")),
      route("/register", () => import("@/features/auth/pages/RegisterPage")),
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          route("/", () => import("@/features/dashboard")),
          route("/transactions", () => import("@/features/transaction")),
          route("/accounts", () => import("@/features/account")),
          route("/categories", () => import("@/features/category")),
          route("/bot", () => import("@/features/bot")),
          route("/profile", () => import("@/features/profile")),
        ],
      },
    ],
  },
  route("*", () => import("@/pages/NotFoundPage")),
];
