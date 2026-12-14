import { convert, formatMoney, formatPercent } from "@/lib/currency";
import { changePct } from "@/lib/kpis";
import { SPORT_LABELS, type CardOverview, type Currency } from "@/lib/types";

interface Props {
  cards: CardOverview[];
  currency: Currency;
  usdChf: number;
}

export function CardTable({ cards, currency, usdChf }: Props) {
  if (cards.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-surface p-8 text-center text-muted">
        Noch keine Karten erfasst. Führe <code className="text-white">supabase/seed.sql</code> für Beispieldaten aus
        oder warte auf den CSV-Import im nächsten Schritt.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full min-w-[900px] whitespace-nowrap text-sm">
        <thead className="bg-surface-2 text-left text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-3 py-2">Sport</th>
            <th className="px-3 py-2">Jahr</th>
            <th className="px-3 py-2">Spieler</th>
            <th className="px-3 py-2">Set</th>
            <th className="px-3 py-2">Nr.</th>
            <th className="px-3 py-2">Parallel</th>
            <th className="px-3 py-2">Grading</th>
            <th className="px-3 py-2 text-right">Kaufpreis</th>
            <th className="px-3 py-2 text-right">Marktwert</th>
            <th className="px-3 py-2 text-right">vs. Kauf</th>
            <th className="px-3 py-2 text-right">30 Tage</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {cards.map((c) => {
            const purchase =
              c.purchase_price != null
                ? convert(Number(c.purchase_price), c.purchase_currency, currency, usdChf)
                : null;
            const current =
              c.current_price != null
                ? convert(Number(c.current_price), c.current_currency ?? "USD", currency, usdChf)
                : null;
            const vsPurchase = changePct(c.purchase_price, c.purchase_currency, c.current_price, c.current_currency, usdChf);
            const vs30d = changePct(c.price_30d, c.price_30d_currency, c.current_price, c.current_currency, usdChf);

            return (
              <tr key={c.id} className="hover:bg-surface-2/60">
                <td className="px-3 py-2 text-muted">{SPORT_LABELS[c.sport]}</td>
                <td className="px-3 py-2 tabular-nums">{c.year ?? "–"}</td>
                <td className="px-3 py-2 font-semibold">{c.player}</td>
                <td className="px-3 py-2 text-muted">{c.set_name ?? "–"}</td>
                <td className="px-3 py-2 text-muted">{c.card_number ?? "–"}</td>
                <td className="px-3 py-2">
                  {c.parallel ?? "–"}
                  {c.print_run ? <span className="ml-1 text-brand-teal">/{c.print_run}</span> : null}
                </td>
                <td className="px-3 py-2">
                  <span className="rounded bg-surface-2 px-2 py-0.5 text-xs">{c.grading}</span>
                </td>
                <td className="px-3 py-2 text-right tabular-nums">{formatMoney(purchase, currency)}</td>
                <td className="px-3 py-2 text-right font-semibold tabular-nums">{formatMoney(current, currency)}</td>
                <Change value={vsPurchase} />
                <Change value={vs30d} />
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Change({ value }: { value: number | null }) {
  const color = value == null ? "text-muted" : value >= 0 ? "text-gain" : "text-loss";
  return <td className={`px-3 py-2 text-right tabular-nums ${color}`}>{formatPercent(value)}</td>;
}
