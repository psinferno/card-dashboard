import { mockProvider } from "./mock";
import type { PriceProvider } from "./types";

export type { PriceProvider, Sale } from "./types";

/**
 * Wählt die Preisquelle anhand der Umgebungsvariable PRICE_PROVIDER.
 * Neue Quellen (z. B. "ebay") werden später hier eingetragen.
 */
const providers: Record<string, PriceProvider> = {
  mock: mockProvider,
};

export function getPriceProvider(): PriceProvider {
  const name = process.env.PRICE_PROVIDER ?? "mock";
  const provider = providers[name];
  if (!provider) {
    throw new Error(
      `Unbekannte Preisquelle "${name}". Verfügbar: ${Object.keys(providers).join(", ")}`,
    );
  }
  return provider;
}
