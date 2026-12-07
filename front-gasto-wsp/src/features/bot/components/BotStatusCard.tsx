import { AlertTriangle, Loader2, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBotContext } from "../context/BotContext";
import { BotConnectedPanel } from "./BotConnectedPanel";
import { BotMessagePanel } from "./BotMessagePanel";
import { BotQrPanel } from "./BotQrPanel";
import { BotStatusBadge } from "./BotStatusBadge";

const BotStatusContent = () => {
  const { status } = useBotContext();

  if (status.isLoading) return <Skeleton className="h-64 w-full" />;

  if (status.isError || !status.data) {
    return (
      <BotMessagePanel icon={AlertTriangle} tone="danger" title="No se pudo consultar el bot">
        <p>{status.errorMessage}</p>
        <Button variant="outline" size="sm" className="mx-auto" onClick={() => status.refetch()}>
          Reintentar
        </Button>
      </BotMessagePanel>
    );
  }

  const state = status.data;
  if (state.status === "connected") return <BotConnectedPanel state={state} />;
  if (state.status === "qr") return <BotQrPanel qr={state.qr} />;
  if (state.status === "connecting") {
    return (
      <BotMessagePanel icon={Loader2} title="Conectando con WhatsApp...">
        <p>En unos segundos aparecerá el código QR o el bot quedará conectado.</p>
      </BotMessagePanel>
    );
  }

  return (
    <BotMessagePanel icon={PowerOff} tone="danger" title="El bot está apagado">
      <p>
        Enciéndelo con <code className="rounded bg-muted px-1.5 py-0.5 whitespace-nowrap">npm run dev</code> dentro de la carpeta{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 whitespace-nowrap">bot-gasto-wsp</code>. Esta página se actualizará sola.
      </p>
    </BotMessagePanel>
  );
};

export const BotStatusCard = () => {
  const { status } = useBotContext();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Conexión con WhatsApp</CardTitle>
        <CardDescription>El bot usa este número para recibir y responder tus mensajes.</CardDescription>
        {status.data && (
          <CardAction>
            <BotStatusBadge status={status.data.status} />
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <BotStatusContent />
      </CardContent>
    </Card>
  );
};
