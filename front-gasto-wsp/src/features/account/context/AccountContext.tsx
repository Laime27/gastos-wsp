import { createScreenContext } from "@/lib/createScreenContext";
import { useAccount } from "../hooks/useAccount";

export const [AccountProvider, useAccountContext] = createScreenContext(useAccount, "Account");
