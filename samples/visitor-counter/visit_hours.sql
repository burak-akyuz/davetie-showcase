-- Visitors per hour and country. Safe to re-run.
-- Totals only: no IP address, device or visitor id is stored.
-- Adds one table and one function; nothing existing is changed.

BEGIN;

CREATE TABLE IF NOT EXISTS public.visit_hours (
  hour timestamptz NOT NULL,
  -- ISO code; ZZ when the country could not be told.
  country text NOT NULL CHECK (country ~ '^[A-Z]{2}$'),
  -- People seen in this hour. Someone who stays 3 hours is in 3 rows.
  visitors integer NOT NULL DEFAULT 0,
  -- People seen for the first time that day; adds up to people per day.
  new_today integer NOT NULL DEFAULT 0,
  PRIMARY KEY (hour, country)
);

ALTER TABLE public.visit_hours ENABLE ROW LEVEL SECURITY;
-- no policies → deny for anon/authenticated; service role bypasses
REVOKE ALL ON TABLE public.visit_hours FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.visit_hours TO service_role;

CREATE OR REPLACE FUNCTION public.record_visit(
  p_country text,
  p_new_today boolean
)
RETURNS void
LANGUAGE sql
SET search_path = ''
AS $$
  INSERT INTO public.visit_hours AS v (hour, country, visitors, new_today)
  VALUES (date_trunc('hour', now()), p_country, 1, p_new_today::integer)
  ON CONFLICT (hour, country) DO UPDATE
  SET visitors = v.visitors + 1,
      new_today = v.new_today + EXCLUDED.new_today;
$$;

REVOKE ALL ON FUNCTION public.record_visit(text, boolean)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_visit(text, boolean) TO service_role;

COMMIT;

NOTIFY pgrst, 'reload schema';
