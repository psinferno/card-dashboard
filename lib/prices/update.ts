import "server-only";
import { getSupabaseAdmin } from "../supabase/server";
import { convert, DEFAULT_USD_CHF, fetchUsdChfRate } from "../currency";
import { buildSearchQuery } from "../search";
import type { Card } from "../types";
import { average, removeOutliers } from "./outliers";
import { getPriceProvider } from "./index";

export interface UpdateResult {
  provider: string;
  date: string;
  usdChf: number;
  updated: number;
  skipped: number;
  errors: { cardId: string; player: string; message: string }[];
}

/**
 * Holt für jede Karte die letzten Verkäufe, filtert Ausreißer,
 * bildet den Durchschnitt und speichert ihn als Preispunkt von heute.
 * Ein erneuter Lauf am selben Tag überschreibt den Tageswert.
 */
export async function updateAllPrices(): Promise<UpdateResult> {
  const supabase = getSupabaseAdmin();
  const provider = getPriceProvider();
  const today = new Date().toISOString().slice(0, 10);

  // 1) Wechselkurs aktualisieren (Fehler hier sind nicht schlimm)
  let usdChf = DEFAULT_USD_CHF;
  try {
    usdChf = await fetchUsdChfRate();
    await supabase
      .from("fx_rates")
      .upsert({ rate_date: today, base: "USD", quote: "CHF", rate: usdChf });
  } catch (err) {
    console.warn("Wechselkurs konnte nicht geladen werden, nutze Fallback", err);
  }

  // 2) Alle Karten laden
  const { data: cards, error } = await supabase.from("cards").select("*");
  if (error) throw new Error(`Karten konnten nicht geladen werden: ${error.message}`);

  const result: UpdateResult = {
    provider: provider.name,
    date: today,
    usdChf,
    updated: 0,
    skipped: 0,
    errors: [],
  };

  // 3) Karte für Karte abfragen (nacheinander, um die API nicht zu überlasten)
  for (const card of (cards ?? []) as Card[]) {
    try {
      const sales = await provider.fetchRecentSales(card, buildSearchQuery(card));
      const pricesUsd = sales.map((s) => convert(s.price, s.currency, "USD", usdChf));
      const filtered = removeOutliers(pricesUsd);
      const avg = average(filtered);

      if (avg == null) {
        result.skipped++;
        continue;
      }

      const { error: upsertError } = await supabase.from("price_points").upsert(
        {
          card_id: card.id,
          price_date: today,
          price: Math.round(avg * 100) / 100,
          currency: "USD",
          sample_size: filtered.length,
          source: provider.name,
        },
        { onConflict: "card_id,price_date" },
      );
      if (upsertError) throw new Error(upsertError.message);
      result.updated++;
    } catch (err) {
      result.errors.push({
        cardId: card.id,
        player: card.player,
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return result;
}
