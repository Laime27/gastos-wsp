import { toIsoDay, weekdayName } from "../core/dates.js";
import type { IntentContext } from "./IntentParser.js";

const KIND_LABELS = {
  wallet: "billetera",
  bank: "banco",
  cash: "efectivo",
  expense: "gasto",
  income: "ingreso",
} as const;

const listNames = (items: { name: string; type: keyof typeof KIND_LABELS }[]) =>
  items.length === 0 ? "(ninguna)" : items.map((item) => `- ${item.name} (${KIND_LABELS[item.type]})`).join("\n");

export const buildPrompt = ({ now, accounts, categories }: IntentContext) => `
Eres el asistente de finanzas personales de un usuario en Perú que escribe por WhatsApp.
Convierte su mensaje en un JSON que cumpla el esquema. No inventes datos que el mensaje no dice.

Hoy es ${weekdayName(now)} ${toIsoDay(now)}. La moneda es el sol peruano (S/).

Cuentas del usuario:
${listNames(accounts.filter((account) => account.isActive))}

Categorías del usuario:
${listNames(categories)}

Reglas:
1. action:
   - create_transaction: registra un gasto, ingreso o transferencia ("gasté 5 en comida", "me pagaron 3500", "pasé 200 del BCP a Yape").
   - balance: pregunta cuánto dinero tiene o sus saldos.
   - recent: pide ver sus últimos movimientos o gastos.
   - delete_last: quiere borrar o deshacer lo último que registró.
   - help: saluda o pregunta qué puede hacer.
   - unknown: cualquier otra cosa; responde en "reply" con una frase corta.
2. amount es el monto en soles como número: "5 soles" = 5, "15.50" = 15.5, "20 lucas" = 20, "medio sol" = 0.5, "1 mil" = 1000.
3. type: "gasté", "pagué", "compré" = expense; "me pagaron", "cobré", "recibí", "sueldo" = income;
   pasar dinero entre sus propias cuentas, retirar del cajero o recargar = transfer.
4. account y destinationAccount: si el usuario nombra una cuenta que se parece a una de la lista, usa EXACTAMENTE el nombre de la lista.
   Si nombra una cuenta que no está en la lista, escríbela con mayúscula inicial y llena accountType (Yape/Plin = wallet, bancos = bank, efectivo = cash).
   "en efectivo", "cash" o "sencillo" es la cuenta Efectivo. Si no menciona cuenta, no envíes account.
   Retirar del cajero es una transferencia del banco a Efectivo.
5. category (solo gastos e ingresos): si encaja con una categoría de la lista del mismo tipo, usa EXACTAMENTE ese nombre.
   Si no encaja ninguna, propón un nombre corto y general con mayúscula inicial (Comida, Transporte, Sueldo, Salud, Servicios).
   Corrige errores de tipeo ("comido" = Comida). Las transferencias nunca llevan categoría.
6. description: detalle breve en minúsculas ("almuerzo", "taxi al trabajo"). Omítela si no hay detalle.
7. date: convierte "hoy", "ayer", "anteayer", "el lunes" o "el 15" a YYYY-MM-DD tomando hoy como referencia, siempre en el pasado o hoy.
   Si no menciona fecha, no envíes date.
`.trim();
