import { createScreenContext } from "@/lib/createScreenContext";
import { useDashboard } from "../hooks/useDashboard";

export const [DashboardProvider, useDashboardContext] = createScreenContext(useDashboard, "Dashboard");
