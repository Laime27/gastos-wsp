const MAX_CENTS = 2_000_000_000;

const formatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
});

export const formatMoney = (cents: number) => formatter.format(cents / 100);

export const toCents = (soles: number) => Math.round(soles * 100);

export const isValidCents = (cents: number) => Number.isInteger(cents) && cents > 0 && cents <= MAX_CENTS;

export const parseAmount = (value: string) => {
  const clean = value.replace(/s\/\.?/i, "").replace(/soles?/i, "").trim().replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return undefined;
  return Number(clean);
};
