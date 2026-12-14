import { convert } from "./currency";
import type { CardOverview, Currency } from "./types";

export interface Kpis {
  totalValue: number;
  totalCost: number;
  profit: number;
  profitPct: number | null;
  pricedCards: number;
  totalCards: number;
}

/**
 * Summiert Wert und Einsatz in der gewünschten Anzeigewährung.
 * Gewinn/Verlust zählt nur Karten, die schon einen Marktpreis haben,
 * sonst würden Karten ohne Preis den Gewinn verfälschen.
 */
export function computeKpis(cards: CardOverview[], display: Currency, usdChf: number): Kpis {
  let totalValue = 0;
  let totalCost = 0;
  let pricedCost = 0;
  let pricedCards = 0;

  for (const c of cards) {
    const cost =
      c.purchase_price != null ? convert(Number(c.purchase_price), c.purchase_currency, display, usdChf) : 0;
    totalCost += cost;

    if (c.current_price != null) {
      totalValue += convert(Number(c.current_price), c.current_currency ?? "USD", display, usdChf);
      pricedCost += cost;
      pricedCards++;
    }
  }

  const profit = totalValue - pricedCost;
  return {
    totalValue,
    totalCost,
    profit,
    profitPct: pricedCost > 0 ? (profit / pricedCost) * 100 : null,
    pricedCards,
    totalCards: cards.length,
  };
}

/** Veränderung in % zwischen zwei Beträgen in (ggf.) verschiedenen Währungen. */
export function changePct(
  from: number | null,
  fromCur: Currency | null,
  to: number | null,
  toCur: Currency | null,
  usdChf: number,
): number | null {
  if (from == null || to == null || Number(from) <= 0) return null;
  const toInFromCur = convert(Number(to), toCur ?? "USD", fromCur ?? "USD", usdChf);
  return ((toInFromCur - Number(from)) / Number(from)) * 100;
}
