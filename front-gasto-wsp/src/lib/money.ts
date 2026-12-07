const formatter = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
});

export const MONEY_PATTERN = /^\d+(\.\d{1,2})?$/;
export const SIGNED_MONEY_PATTERN = /^-?\d+(\.\d{1,2})?$/;

export const formatMoney = (cents: number) => formatter.format(cents / 100);

export const centsToInput = (cents: number) => (cents / 100).toFixed(2);

export const inputToCents = (value: string) => Math.round(Number(value) * 100);
