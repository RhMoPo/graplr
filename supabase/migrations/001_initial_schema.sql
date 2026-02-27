-- Enable PostGIS extension for distance queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Enums
CREATE TYPE weight_class AS ENUM (
  'rooster', 'light_feather', 'feather', 'light', 'middle',
  'medium_heavy', 'heavy', 'super_heavy', 'ultra_heavy'
);

CREATE TYPE belt AS ENUM (
  'white', 'blue', 'purple', 'brown', 'black'
);

CREATE TYPE gi_preference AS ENUM (
  'gi', 'nogi', 'both'
);

CREATE TYPE swipe_direction AS ENUM (
  'left', 'right'
);

-- Profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  weight_class weight_class NOT NULL,
  belt belt NOT NULL DEFAULT 'white',
  stripes INT NOT NULL DEFAULT 0 CHECK (stripes >= 0 AND stripes <= 4),
  gi_preference gi_preference NOT NULL DEFAULT 'both',
  home_gym TEXT,
  location_lat DOUBLE PRECISION NOT NULL,
  location_lng DOUBLE PRECISION NOT NULL,
  location_city TEXT NOT NULL,
  location_geo GEOGRAPHY(Point, 4326),
  bio TEXT,
  date_of_birth DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-populate geography column from lat/lng
CREATE OR REPLACE FUNCTION update_location_geo()
RETURNS TRIGGER AS $$
BEGIN
  NEW.location_geo := ST_SetSRID(ST_MakePoint(NEW.location_lng, NEW.location_lat), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_location_geo
  BEFORE INSERT OR UPDATE OF location_lat, location_lng ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_location_geo();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Filter preferences table
CREATE TABLE filter_preferences (
  user_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  min_weight_class weight_class NOT NULL DEFAULT 'rooster',
  max_weight_class weight_class NOT NULL DEFAULT 'ultra_heavy',
  min_belt belt NOT NULL DEFAULT 'white',
  max_belt belt NOT NULL DEFAULT 'black',
  gi_preference gi_preference NOT NULL DEFAULT 'both',
  max_distance_km INT NOT NULL DEFAULT 50 CHECK (max_distance_km > 0)
);

-- Swipes table
CREATE TABLE swipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  swiper_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  swiped_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  direction swipe_direction NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (swiper_id, swiped_id)
);

-- Matches table
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user1_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  user2_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user1_id, user2_id),
  CHECK (user1_id < user2_id)
);

-- Messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (content <> ''),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_swipes_swiper_id ON swipes(swiper_id);
CREATE INDEX idx_swipes_swiped_id ON swipes(swiped_id);
CREATE INDEX idx_swipes_direction ON swipes(direction);
CREATE INDEX idx_matches_user1_id ON matches(user1_id);
CREATE INDEX idx_matches_user2_id ON matches(user2_id);
CREATE INDEX idx_messages_match_id ON messages(match_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_profiles_location_geo ON profiles USING GIST(location_geo);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE filter_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE swipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies: profiles
CREATE POLICY "Authenticated users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- RLS Policies: filter_preferences
CREATE POLICY "Users can view their own filter preferences"
  ON filter_preferences FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own filter preferences"
  ON filter_preferences FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own filter preferences"
  ON filter_preferences FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own filter preferences"
  ON filter_preferences FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies: swipes
CREATE POLICY "Users can insert their own swipes"
  ON swipes FOR INSERT
  TO authenticated
  WITH CHECK (swiper_id = auth.uid());

CREATE POLICY "Users can view their own swipes"
  ON swipes FOR SELECT
  TO authenticated
  USING (swiper_id = auth.uid());

-- RLS Policies: matches
CREATE POLICY "Users can view their own matches"
  ON matches FOR SELECT
  TO authenticated
  USING (user1_id = auth.uid() OR user2_id = auth.uid());

-- RLS Policies: messages
CREATE POLICY "Users can insert messages to their matches"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM matches
      WHERE matches.id = match_id
        AND (matches.user1_id = auth.uid() OR matches.user2_id = auth.uid())
    )
  );

CREATE POLICY "Users can view messages from their matches"
  ON messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM matches
      WHERE matches.id = match_id
        AND (matches.user1_id = auth.uid() OR matches.user2_id = auth.uid())
    )
  );

-- Trigger: auto-create match on mutual right swipe
CREATE OR REPLACE FUNCTION handle_new_swipe()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.direction = 'right' THEN
    -- Check if the reverse right swipe exists
    IF EXISTS (
      SELECT 1 FROM swipes
      WHERE swiper_id = NEW.swiped_id
        AND swiped_id = NEW.swiper_id
        AND direction = 'right'
    ) THEN
      -- Insert match with user1_id < user2_id to satisfy CHECK constraint
      INSERT INTO matches (user1_id, user2_id)
      VALUES (
        LEAST(NEW.swiper_id, NEW.swiped_id),
        GREATEST(NEW.swiper_id, NEW.swiped_id)
      )
      ON CONFLICT (user1_id, user2_id) DO NOTHING;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_handle_new_swipe
  AFTER INSERT ON swipes
  FOR EACH ROW EXECUTE FUNCTION handle_new_swipe();

-- Function: get swipe stack with filters and distance
CREATE OR REPLACE FUNCTION get_swipe_stack(p_user_id UUID, p_limit INT DEFAULT 20)
RETURNS SETOF profiles AS $$
BEGIN
  RETURN QUERY
  SELECT p.*
  FROM profiles p
  JOIN filter_preferences fp ON fp.user_id = p_user_id
  WHERE p.id <> p_user_id
    -- Exclude already-swiped profiles
    AND NOT EXISTS (
      SELECT 1 FROM swipes s
      WHERE s.swiper_id = p_user_id AND s.swiped_id = p.id
    )
    -- Weight class range filter (using enum ordering)
    AND p.weight_class >= fp.min_weight_class
    AND p.weight_class <= fp.max_weight_class
    -- Belt range filter (using enum ordering)
    AND p.belt >= fp.min_belt
    AND p.belt <= fp.max_belt
    -- Gi preference compatibility
    AND (fp.gi_preference = 'both' OR p.gi_preference = 'both' OR p.gi_preference = fp.gi_preference)
    -- Distance filter
    AND ST_Distance(
      p.location_geo,
      (SELECT pr.location_geo FROM profiles pr WHERE pr.id = p_user_id)
    ) <= fp.max_distance_km * 1000  -- Convert km to meters
  ORDER BY ST_Distance(
    p.location_geo,
    (SELECT pr.location_geo FROM profiles pr WHERE pr.id = p_user_id)
  ) ASC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
