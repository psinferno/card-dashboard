import { Suspense } from "react";
import { Header } from "@/components/Header";
import { CardTable } from "@/components/CardTable";
import { CurrencyToggle } from "@/components/CurrencyToggle";
import { KpiTiles } from "@/components/KpiTiles";
import { getCardOverview, getLatestUsdChf } from "@/lib/data";
import { computeKpis } from "@/lib/kpis";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import type { Currency } from "@/lib/types";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6">
        <Suspense fallback={<LoadingState />}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const params = await searchParams;
  const currency: Currency = params.currency === "USD" ? "USD" : "CHF";

  if (!isSupabaseConfigured()) return <SetupNotice />;

  const [cards, usdChf] = await Promise.all([getCardOverview(), getLatestUsdChf()]);
  const kpis = computeKpis(cards, currency, usdChf);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Meine Sammlung</h1>
          <p className="text-sm text-muted">
            {cards.length} Karten · Kurs 1 USD = {usdChf.toFixed(4)} CHF
          </p>
        </div>
        <CurrencyToggle current={currency} />
      </div>

      <KpiTiles kpis={kpis} currency={currency} />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Alle Karten</h2>
        <CardTable cards={cards} currency={currency} usdChf={usdChf} />
      </section>
    </>
  );
}

function LoadingState() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-48 rounded bg-surface" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-24 rounded-xl bg-surface" />
        ))}
      </div>
      <div className="h-64 rounded-xl bg-surface" />
    </div>
  );
}

function SetupNotice() {
  return (
    <div className="rounded-xl border border-brand-teal/40 bg-surface p-6">
      <h1 className="text-xl font-bold brand-gradient-text">Fast geschafft!</h1>
      <p className="mt-2 text-muted">
        Die App läuft, aber die Verbindung zu Supabase fehlt noch. Kopiere <code className="text-white">.env.example</code>{" "}
        nach <code className="text-white">.env.local</code>, trage URL und Secret Key ein und starte{" "}
        <code className="text-white">npm run dev</code> neu.
      </p>
    </div>
  );
}
