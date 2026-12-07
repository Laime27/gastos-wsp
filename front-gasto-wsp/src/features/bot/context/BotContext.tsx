import { createScreenContext } from "@/lib/createScreenContext";
import { useBot } from "../hooks/useBot";

export const [BotProvider, useBotContext] = createScreenContext(useBot, "Bot");
