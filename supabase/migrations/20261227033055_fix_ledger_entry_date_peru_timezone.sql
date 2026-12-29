ALTER TABLE public.ledger_entries
  ALTER COLUMN entry_date SET DEFAULT ((now() AT TIME ZONE 'America/Lima')::date);

UPDATE public.ledger_entries
SET entry_date = (created_at AT TIME ZONE 'America/Lima')::date
WHERE entry_date > ((now() AT TIME ZONE 'America/Lima')::date);
