import { CheckCircle2, Unplug } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBotContext } from "../context/BotContext";
import type { BotStatusType } from "../types/BotType";

export const BotConnectedPanel = ({ state }: { state: BotStatusType }) => {
  const { disconnect } = useBotContext();

  return (
    <div className="flex flex-col items-center gap-4 py-6 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-success/12 text-success">
        <CheckCircle2 className="size-9" />
      </span>
      <div className="grid gap-1">
        <h2 className="text-lg font-semibold">El bot está conectado</h2>
        <p className="text-sm text-muted-foreground">
          {state.name ? `${state.name} · ` : ""}
          {state.phone ? `+${state.phone}` : "Número desconocido"}
        </p>
        <p className="text-sm text-muted-foreground">
          Escríbele por WhatsApp desde tu número registrado, por ejemplo: <em>gasté 15 en almuerzo</em>.
        </p>
      </div>
      <Button variant="outline" onClick={() => disconnect.ask(true)}>
        <Unplug />
        Desconectar
      </Button>
    </div>
  );
};
