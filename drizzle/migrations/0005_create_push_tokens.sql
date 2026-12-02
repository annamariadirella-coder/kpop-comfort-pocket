CREATE TABLE public.push_tokens (
  token text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.push_tokens IS 'Push registration tokens for the daily check-in notifications; only the app server (service role) may read or write them.';

GRANT ALL ON public.push_tokens TO service_role;

ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;