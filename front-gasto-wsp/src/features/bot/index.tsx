import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { BotStatusCard } from "./components/BotStatusCard";
import { BotProvider, useBotContext } from "./context/BotContext";

const BotScreen = () => {
  const { disconnect } = useBotContext();

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Conectar bot"
        description="Vincula el WhatsApp del bot para registrar gastos escribiendo mensajes."
      />
      <BotStatusCard />
      <ConfirmDialog
        open={disconnect.isOpen}
        title="Desconectar el bot"
        description="El bot dejará de responder hasta que escanees un nuevo código QR. ¿Quieres continuar?"
        confirmText="Desconectar"
        isPending={disconnect.isPending}
        onConfirm={disconnect.confirm}
        onCancel={disconnect.cancel}
      />
    </div>
  );
};

const Bot = () => (
  <BotProvider>
    <BotScreen />
  </BotProvider>
);

export default Bot;
