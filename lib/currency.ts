import type { Currency } from "./types";

/** Fallback, falls noch kein Wechselkurs in der Datenbank steht. */
export const DEFAULT_USD_CHF = 0.8;

/**
 * Rechnet einen Betrag zwischen USD und CHF um.
 * usdToChf = wie viele CHF ein USD kostet.
 */
export function convert(amount: number, from: Currency, to: Currency, usdToChf: number): number {
  if (from === to) return amount;
  return from === "USD" ? amount * usdToChf : amount / usdToChf;
}

export function formatMoney(amount: number | null | undefined, currency: Currency): string {
  if (amount == null || Number.isNaN(amount)) return "–";
  return new Intl.NumberFormat("de-CH", {
    style: "currency",
    currency,
    maximumFractionDigits: amount >= 1000 ? 0 : 2,
  }).format(amount);
}

export function formatPercent(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "–";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)} %`;
}

/** Holt den aktuellen USD→CHF-Kurs von frankfurter.dev (kostenlos, ohne Schlüssel). */
export async function fetchUsdChfRate(): Promise<number> {
  const res = await fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=CHF");
  if (!res.ok) throw new Error(`Wechselkurs-Abruf fehlgeschlagen: HTTP ${res.status}`);
  const data = (await res.json()) as { rates?: { CHF?: number } };
  const rate = data.rates?.CHF;
  if (!rate || rate <= 0) throw new Error("Wechselkurs-Antwort ohne CHF-Kurs");
  return rate;
}
