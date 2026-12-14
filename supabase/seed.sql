-- =====================================================================
-- Optionale Beispieldaten zum Ausprobieren.
-- Nach schema.sql im Supabase SQL Editor ausführen.
-- Später wieder löschen mit:  delete from public.cards where notes = 'Beispiel';
-- =====================================================================

insert into public.cards
  (sport, year, set_name, player, card_number, parallel, print_run, grading,
   purchase_price, purchase_currency, purchase_date, search_keywords, notes)
values
  ('soccer', 2020, 'Topps Chrome UEFA Champions League', 'Erling Haaland', '#60', 'Refractor', null, 'PSA 10',
   180, 'CHF', '2023-03-12', null, 'Beispiel'),
  ('soccer', 2023, 'Topps Chrome UEFA Club Competitions', 'Jude Bellingham', '#1', 'Gold Refractor', 50, 'Raw',
   95, 'CHF', '2024-01-20', 'bellingham 2023 topps chrome gold /50 -lot -reprint', 'Beispiel'),
  ('nba', 2023, 'Panini Prizm', 'Victor Wembanyama', '#136', 'Silver', null, 'PSA 10',
   420, 'USD', '2024-02-05', null, 'Beispiel'),
  ('nfl', 2017, 'Panini Prizm', 'Patrick Mahomes', '#269', 'Base', null, 'BGS 9.5',
   650, 'USD', '2022-11-30', null, 'Beispiel');

-- Ein paar historische Preispunkte, damit KPIs und Radar etwas anzeigen
insert into public.price_points (card_id, price_date, price, currency, sample_size, source)
select c.id, d.price_date, round((c.purchase_price * d.factor)::numeric, 2), 'USD', 8, 'mock'
from public.cards c
cross join (values
  (current_date - 45, 0.95),
  (current_date - 31, 1.05),
  (current_date - 7,  1.20),
  (current_date,      1.35)
) as d(price_date, factor)
where c.notes = 'Beispiel'
on conflict (card_id, price_date) do nothing;

insert into public.fx_rates (rate_date, base, quote, rate)
values (current_date, 'USD', 'CHF', 0.80)
on conflict do nothing;
