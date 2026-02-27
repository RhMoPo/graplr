CREATE TABLE profile_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  photo_url TEXT NOT NULL,
  position INT NOT NULL CHECK (position >= 0 AND position <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, position)
);

CREATE INDEX idx_profile_photos_user_id ON profile_photos(user_id);

ALTER TABLE profile_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all profile photos"
  ON profile_photos FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can insert their own photos"
  ON profile_photos FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own photos"
  ON profile_photos FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own photos"
  ON profile_photos FOR DELETE TO authenticated
  USING (user_id = auth.uid());
