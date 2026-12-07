import { createScreenContext } from "@/lib/createScreenContext";
import { useProfile } from "../hooks/useProfile";

export const [ProfileProvider, useProfileContext] = createScreenContext(useProfile, "Profile");
