import "server-only";
import { getSupabaseAdmin } from "./supabase/server";
import { DEFAULT_USD_CHF } from "./currency";
import type { CardOverview } from "./types";

export async function getCardOverview(): Promise<CardOverview[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("card_overview")
    .select("*")
    .order("player", { ascending: true });
  if (error) throw new Error(`Karten konnten nicht geladen werden: ${error.message}`);
  return (data ?? []) as CardOverview[];
}

export async function getLatestUsdChf(): Promise<number> {
  const { data } = await getSupabaseAdmin()
    .from("fx_rates")
    .select("rate")
    .eq("base", "USD")
    .eq("quote", "CHF")
    .order("rate_date", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.rate ? Number(data.rate) : DEFAULT_USD_CHF;
}
