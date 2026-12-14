import type { Card } from "./types";

/**
 * Baut den Suchbegriff für eine Karte.
 * Wenn du eigene Keywords hinterlegt hast, werden genau die genutzt
 * (inkl. Ausschlusswörter wie "-lot -reprint"). Sonst bauen wir ihn aus den Feldern.
 */
export function buildSearchQuery(card: Card): string {
  if (card.search_keywords?.trim()) return card.search_keywords.trim();

  const parts = [
    card.year?.toString(),
    card.set_name,
    card.player,
    card.card_number ? `#${card.card_number.replace(/^#/, "")}` : null,
    card.parallel && card.parallel.toLowerCase() !== "base" ? card.parallel : null,
    card.print_run ? `/${card.print_run}` : null,
    card.grading && card.grading.toLowerCase() !== "raw" ? card.grading : null,
  ];
  return parts.filter(Boolean).join(" ");
}

/** Link zu den verkauften Artikeln auf eBay (für die Gegenkontrolle). */
export function ebaySoldUrl(card: Card): string {
  const q = encodeURIComponent(buildSearchQuery(card));
  return `https://www.ebay.com/sch/i.html?_nkw=${q}&LH_Sold=1&LH_Complete=1`;
}
