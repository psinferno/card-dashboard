import type { Card, Currency } from "../types";

/** Ein einzelner Verkauf, wie ihn eine Preisquelle liefert. */
export interface Sale {
  price: number;
  currency: Currency;
  soldAt: string; // ISO-Datum
  title?: string;
  url?: string;
}

/**
 * Jede Preisquelle (Mock, eBay, SportsCardsPro, ...) muss nur diese
 * Schnittstelle erfüllen. So können wir die Quelle später austauschen,
 * ohne den Rest der App anzufassen.
 */
export interface PriceProvider {
  /** Kurzname, wird in price_points.source gespeichert. */
  readonly name: string;
  /** Liefert die letzten Verkäufe für eine Karte. */
  fetchRecentSales(card: Card, searchQuery: string): Promise<Sale[]>;
}
