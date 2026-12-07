const pad = (value: number) => String(value).padStart(2, "0");

const NOON = 12;

export const toIsoDay = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const weekdayName = (date: Date) => new Intl.DateTimeFormat("es-PE", { weekday: "long" }).format(date);

export const formatShortDate = (iso: string) =>
  new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "2-digit" }).format(new Date(iso));

export const formatLongDate = (iso: string) =>
  new Intl.DateTimeFormat("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));

export const resolveOccurredAt = (day: string | undefined, now: Date) => {
  const match = day?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match || day === toIsoDay(now)) return now.toISOString();
  const [, year, month, date] = match.map(Number) as [number, number, number, number];
  const occurred = new Date(year, month - 1, date, NOON);
  return Number.isNaN(occurred.getTime()) ? now.toISOString() : occurred.toISOString();
};
