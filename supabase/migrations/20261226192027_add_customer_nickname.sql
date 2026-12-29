ALTER TABLE public.customer_profiles
ADD COLUMN IF NOT EXISTS nickname text NOT NULL DEFAULT '';
