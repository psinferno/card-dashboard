-- =====================================================================
-- Card Dashboard: Datenbank-Schema
-- Einmal komplett im Supabase SQL Editor ausführen.
-- Das Skript kann gefahrlos mehrfach ausgeführt werden.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Karten: deine Sammlung
-- ---------------------------------------------------------------------
create table if not exists public.cards (
  id                uuid primary key default gen_random_uuid(),
  sport             text not null default 'soccer'
                    check (sport in ('soccer', 'nfl', 'nba', 'other')),
  year              integer check (year between 1900 and 2100),
  set_name          text,               -- Hersteller/Set, z. B. "Topps Chrome UCL"
  player            text not null,      -- Spieler
  card_number       text,               -- Kartennummer, z. B. "#17" oder "RC-12"
  parallel          text,               -- z. B. "Silver Refractor"
  print_run         integer check (print_run > 0),  -- Limitierung, z. B. 99 für /99
  grading           text not null default 'Raw',    -- z. B. "PSA 10", "BGS 9.5", "Raw"
  purchase_price    numeric(12, 2) check (purchase_price >= 0),
  purchase_currency text not null default 'CHF'
                    check (purchase_currency in ('USD', 'CHF')),
  purchase_date     date,
  search_keywords   text,               -- eigene Suche inkl. Ausschlusswörter, z. B. "haaland silver psa 10 -lot -reprint"
  notes             text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists cards_player_idx on public.cards (player);

-- updated_at automatisch setzen
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists cards_set_updated_at on public.cards;
create trigger cards_set_updated_at
  before update on public.cards
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 2) Preispunkte: ein Marktpreis pro Karte und Tag
-- ---------------------------------------------------------------------
create table if not exists public.price_points (
  id           bigint generated always as identity primary key,
  card_id      uuid not null references public.cards (id) on delete cascade,
  price_date   date not null default current_date,
  price        numeric(12, 2) not null check (price >= 0),
  currency     text not null default 'USD' check (currency in ('USD', 'CHF')),
  sample_size  integer not null default 0,   -- wie viele Verkäufe nach dem Ausreißer-Filter übrig blieben
  source       text not null,                -- z. B. "mock", "ebay", "sportscardspro"
  created_at   timestamptz not null default now(),
  unique (card_id, price_date)
);

create index if not exists price_points_card_date_idx
  on public.price_points (card_id, price_date desc);

-- ---------------------------------------------------------------------
-- 3) Wechselkurse: USD -> CHF pro Tag
-- ---------------------------------------------------------------------
create table if not exists public.fx_rates (
  rate_date  date not null,
  base       text not null,
  quote      text not null,
  rate       numeric(12, 6) not null check (rate > 0),
  primary key (rate_date, base, quote)
);

-- ---------------------------------------------------------------------
-- 4) Übersicht pro Karte: aktueller Preis und Preis vor 30 Tagen
-- ---------------------------------------------------------------------
create or replace view public.card_overview
with (security_invoker = true) as
select
  c.*,
  latest.price       as current_price,
  latest.currency    as current_currency,
  latest.price_date  as current_price_date,
  past.price         as price_30d,
  past.currency      as price_30d_currency
from public.cards c
left join lateral (
  select p.price, p.currency, p.price_date
  from public.price_points p
  where p.card_id = c.id
  order by p.price_date desc
  limit 1
) latest on true
left join lateral (
  select p.price, p.currency
  from public.price_points p
  where p.card_id = c.id
    and p.price_date <= current_date - 30
  order by p.price_date desc
  limit 1
) past on true;

-- ---------------------------------------------------------------------
-- 5) Sicherheit: Row Level Security an, keine öffentlichen Regeln.
--    Nur unser Server (mit dem geheimen Secret Key) darf lesen/schreiben.
-- ---------------------------------------------------------------------
alter table public.cards        enable row level security;
alter table public.price_points enable row level security;
alter table public.fx_rates     enable row level security;
