export type Sport = "soccer" | "nfl" | "nba" | "other";
export type Currency = "USD" | "CHF";

/** Eine Karte, so wie sie in der Tabelle `cards` steht. */
export interface Card {
  id: string;
  sport: Sport;
  year: number | null;
  set_name: string | null;
  player: string;
  card_number: string | null;
  parallel: string | null;
  print_run: number | null;
  grading: string;
  purchase_price: number | null;
  purchase_currency: Currency;
  purchase_date: string | null;
  search_keywords: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

/** Eine Zeile aus der View `card_overview` (Karte + aktuelle Preise). */
export interface CardOverview extends Card {
  current_price: number | null;
  current_currency: Currency | null;
  current_price_date: string | null;
  price_30d: number | null;
  price_30d_currency: Currency | null;
}

export const SPORT_LABELS: Record<Sport, string> = {
  soccer: "Fussball",
  nfl: "NFL",
  nba: "NBA",
  other: "Andere",
};
