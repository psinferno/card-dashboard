# 3072 Cards · Sammlungs-Dashboard

Web-Dashboard für meine Sports Trading Cards (Fussball, NFL, NBA): Marktwert verfolgen,
Gewinner erkennen, gute Verkaufszeitpunkte finden.

**Tech-Stack:** Next.js 16 (App Router, TypeScript, Tailwind CSS) · Supabase (PostgreSQL) · Vercel (Hosting + täglicher Cron)

## Projektstruktur

```
app/
  page.tsx                    Dashboard: KPIs + Kartentabelle
  api/prices/update/route.ts  Preis-Update (täglich per Cron oder manuell)
  layout.tsx, globals.css     Grundlayout und Farben (aus dem Logo)
components/                   Header, KPI-Kacheln, Tabelle, Währungsumschalter
lib/
  supabase/server.ts          Datenbank-Verbindung (nur Server)
  prices/                     Austauschbare Preisquelle, Ausreißer-Filter, Update-Logik
  currency.ts                 USD ↔ CHF
  search.ts                   Suchbegriff + eBay-Link pro Karte
  kpis.ts                     Gesamtwert, Einsatz, Gewinn/Verlust
supabase/
  schema.sql                  Tabellen: cards, price_points, fx_rates + View card_overview
  seed.sql                    Optionale Beispieldaten
proxy.ts                      Passwortschutz (wenn DASHBOARD_PASSWORD gesetzt)
vercel.json                   Täglicher Cron-Job (05:00 UTC)
.env.example                  Vorlage für die geheimen Einstellungen
```

## Lokal starten

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
# .env.local ausfüllen
npm run dev
```

Dann <http://localhost:3000> öffnen.

## Preise manuell aktualisieren

```bash
curl -H "Authorization: Bearer DEIN_CRON_SECRET" http://localhost:3000/api/prices/update
```

Die Preisquelle steht vorerst auf `mock` (erfundene Testdaten). Eine echte Quelle wird in
`lib/prices/` als weiterer `PriceProvider` ergänzt und über `PRICE_PROVIDER` ausgewählt.
