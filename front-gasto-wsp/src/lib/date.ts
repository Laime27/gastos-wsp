const dateFormatter = new Intl.DateTimeFormat("es-PE", { dateStyle: "medium" });
const dateTimeFormatter = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "medium",
  timeStyle: "short",
});

const pad = (value: number) => String(value).padStart(2, "0");

export const formatDate = (iso: string) => dateFormatter.format(new Date(iso));

export const formatDateTime = (iso: string) => dateTimeFormatter.format(new Date(iso));

export const toDateTimeLocal = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const fromDateTimeLocal = (value: string) => new Date(value).toISOString();

export const startOfDayIso = (day: string) => new Date(`${day}T00:00:00`).toISOString();

export const endOfDayIso = (day: string) => new Date(`${day}T23:59:59.999`).toISOString();
