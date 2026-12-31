-- Live New Year wishes shown on /new-year
CREATE TABLE IF NOT EXISTS public.new_year_wishes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_user_id UUID,
    author_name TEXT NOT NULL,
    author_avatar TEXT,
    verification_tier TEXT,
    body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 120),
    hidden BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Only the server (service role) reads and writes wishes
ALTER TABLE public.new_year_wishes ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_new_year_wishes_recent ON public.new_year_wishes (created_at DESC);
