import { formatInTimeZone } from "date-fns-tz";

const TZ = "America/Sao_Paulo";

export function todayInSaoPaulo(): string {
  return formatInTimeZone(new Date(), TZ, "yyyy-MM-dd");
}

export function formatDatePtBr(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return formatInTimeZone(d, TZ, "dd/MM/yyyy");
}

export function formatDateTimePtBr(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return formatInTimeZone(d, TZ, "dd/MM/yyyy HH:mm");
}