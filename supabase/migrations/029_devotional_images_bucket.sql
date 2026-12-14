-- Public bucket for images inside devotional explanations
INSERT INTO storage.buckets (id, name, public)
VALUES ('devotional-images', 'devotional-images', true)
ON CONFLICT (id) DO NOTHING;
