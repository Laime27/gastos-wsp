import { Skeleton } from "@/components/ui/skeleton";

const STEPS = [
  "Abre WhatsApp en el celular del número que será el bot.",
  "Toca Menú o Configuración > Dispositivos vinculados.",
  "Toca Vincular un dispositivo y apunta la cámara a este código.",
];

export const BotQrPanel = ({ qr }: { qr: string | null }) => (
  <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
    <div className="mx-auto rounded-2xl border bg-white p-3 shadow-sm">
      {qr ? (
        <img src={qr} alt="Código QR para vincular WhatsApp" className="size-64" />
      ) : (
        <Skeleton className="size-64" />
      )}
    </div>
    <div className="grid gap-3">
      <h2 className="text-lg font-semibold">Escanea el código con WhatsApp</h2>
      <ol className="grid gap-2">
        {STEPS.map((step, index) => (
          <li key={step} className="flex gap-3 text-sm text-muted-foreground">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
              {index + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">El código cambia cada pocos segundos; esta página lo actualiza sola.</p>
    </div>
  </div>
);
