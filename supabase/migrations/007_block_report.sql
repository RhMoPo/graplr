-- Blocked users table
CREATE TABLE blocked_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE INDEX idx_blocked_users_blocker_id ON blocked_users(blocker_id);
CREATE INDEX idx_blocked_users_blocked_id ON blocked_users(blocked_id);

ALTER TABLE blocked_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own blocks"
  ON blocked_users FOR SELECT TO authenticated
  USING (blocker_id = auth.uid());

CREATE POLICY "Users can block others"
  ON blocked_users FOR INSERT TO authenticated
  WITH CHECK (blocker_id = auth.uid());

CREATE POLICY "Users can unblock others"
  ON blocked_users FOR DELETE TO authenticated
  USING (blocker_id = auth.uid());

-- Reports table
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reported_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reports_reporter_id ON reports(reporter_id);
CREATE INDEX idx_reports_reported_id ON reports(reported_id);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can submit their own reports"
  ON reports FOR INSERT TO authenticated
  WITH CHECK (reporter_id = auth.uid());

-- Update get_swipe_stack to exclude blocked users (both directions)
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
    -- Exclude blocked users (both directions)
    AND NOT EXISTS (
      SELECT 1 FROM blocked_users b
      WHERE (b.blocker_id = p_user_id AND b.blocked_id = p.id)
         OR (b.blocker_id = p.id AND b.blocked_id = p_user_id)
    )
    -- Weight class range filter
    AND p.weight_class >= fp.min_weight_class
    AND p.weight_class <= fp.max_weight_class
    -- Belt range filter
    AND p.belt >= fp.min_belt
    AND p.belt <= fp.max_belt
    -- Gi preference compatibility
    AND (fp.gi_preference = 'both' OR p.gi_preference = 'both' OR p.gi_preference = fp.gi_preference)
    -- Distance filter
    AND ST_Distance(
      p.location_geo,
      (SELECT pr.location_geo FROM profiles pr WHERE pr.id = p_user_id)
    ) <= fp.max_distance_km * 1000
  ORDER BY ST_Distance(
    p.location_geo,
    (SELECT pr.location_geo FROM profiles pr WHERE pr.id = p_user_id)
  ) ASC
  LIMIT p_limit;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
