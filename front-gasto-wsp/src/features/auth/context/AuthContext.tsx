import { createScreenContext } from "@/lib/createScreenContext";
import { useAuthSession } from "../hooks/useAuthSession";

export const [AuthProvider, useAuth] = createScreenContext(useAuthSession, "Auth");
