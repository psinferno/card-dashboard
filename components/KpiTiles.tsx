import { formatMoney, formatPercent } from "@/lib/currency";
import type { Kpis } from "@/lib/kpis";
import type { Currency } from "@/lib/types";

export function KpiTiles({ kpis, currency }: { kpis: Kpis; currency: Currency }) {
  const profitColor = kpis.profit >= 0 ? "text-gain" : "text-loss";
  const tiles = [
    {
      label: "Gesamtwert",
      value: formatMoney(kpis.totalValue, currency),
      hint: `${kpis.pricedCards} von ${kpis.totalCards} Karten mit Marktpreis`,
    },
    { label: "Gesamteinsatz", value: formatMoney(kpis.totalCost, currency), hint: "Summe aller Kaufpreise" },
    {
      label: "Gewinn / Verlust",
      value: formatMoney(kpis.profit, currency),
      hint: "nur Karten mit Marktpreis",
      color: profitColor,
    },
    { label: "Rendite", value: formatPercent(kpis.profitPct), hint: "gegenüber Kaufpreis", color: profitColor },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-xl border border-line bg-surface p-4">
          <p className="text-xs uppercase tracking-wide text-muted">{t.label}</p>
          <p className={`mt-1 text-xl font-bold tabular-nums sm:text-2xl ${t.color ?? ""}`}>{t.value}</p>
          <p className="mt-1 text-xs text-muted">{t.hint}</p>
        </div>
      ))}
    </div>
  );
}
