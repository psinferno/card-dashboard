import type { Card } from "../types";
import type { PriceProvider, Sale } from "./types";

/**
 * Platzhalter-Preisquelle mit erfundenen Daten.
 * Damit können wir das ganze System (Cron, Speicherung, Charts) testen,
 * bevor eine echte Preis-API angebunden ist.
 */
export const mockProvider: PriceProvider = {
  name: "mock",
  async fetchRecentSales(card: Card): Promise<Sale[]> {
    const base = card.purchase_price && card.purchase_price > 0 ? card.purchase_price : 50;
    const today = new Date().toISOString().slice(0, 10);
    const rand = seededRandom(`${card.id}-${today}`);

    // Langsamer Trend pro Karte, damit die Historie nach etwas aussieht
    const trend = 0.8 + rand() * 0.6;

    const sales: Sale[] = Array.from({ length: 10 }, (_, i) => ({
      price: round2(base * trend * (0.9 + rand() * 0.2)),
      currency: "USD",
      soldAt: new Date(Date.now() - i * 86_400_000).toISOString(),
      title: `Mock-Verkauf ${i + 1}`,
    }));

    // Zwei Ausreißer, damit man sieht, dass der Filter funktioniert
    sales.push({ price: round2(base * 5), currency: "USD", soldAt: today, title: "Ausreißer hoch" });
    sales.push({ price: round2(base * 0.1), currency: "USD", soldAt: today, title: "Ausreißer tief" });
    return sales;
  },
};

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

/** Kleiner deterministischer Zufallsgenerator (gleiches Seed = gleiche Zahlen). */
function seededRandom(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
