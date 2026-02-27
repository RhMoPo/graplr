-- Seed data for Graplr development
-- Creates test users in Supabase Auth and corresponding profiles

-- Create test users in auth.users (password: 'password123' for all)
-- Using Supabase's auth schema directly for local dev seeding
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new, email_change_token_current, email_change_confirm_status, phone_change, phone_change_token, reauthentication_token, is_sso_user, raw_app_meta_data, raw_user_meta_data)
VALUES
  ('a1111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'alice@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}'),
  ('b2222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'bob@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}'),
  ('c3333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'charlie@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}'),
  ('d4444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dana@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}'),
  ('e5555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'eli@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}'),
  ('f6666666-6666-6666-6666-666666666666', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'fiona@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}'),
  ('a7777777-7777-7777-7777-777777777777', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'greg@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}'),
  ('b8888888-8888-8888-8888-888888888888', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'hannah@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}'),
  ('c9999999-9999-9999-9999-999999999999', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ivan@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}'),
  ('d0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'julia@test.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '', '', '', '', '', 0, '', '', '', false, '{"provider":"email","providers":["email"]}', '{}')
ON CONFLICT (id) DO NOTHING;

-- Create identities for each user (required by Supabase Auth)
INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
VALUES
  ('a1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', '{"sub":"a1111111-1111-1111-1111-111111111111","email":"alice@test.com"}', 'email', now(), now(), now()),
  ('b2222222-2222-2222-2222-222222222222', 'b2222222-2222-2222-2222-222222222222', 'b2222222-2222-2222-2222-222222222222', '{"sub":"b2222222-2222-2222-2222-222222222222","email":"bob@test.com"}', 'email', now(), now(), now()),
  ('c3333333-3333-3333-3333-333333333333', 'c3333333-3333-3333-3333-333333333333', 'c3333333-3333-3333-3333-333333333333', '{"sub":"c3333333-3333-3333-3333-333333333333","email":"charlie@test.com"}', 'email', now(), now(), now()),
  ('d4444444-4444-4444-4444-444444444444', 'd4444444-4444-4444-4444-444444444444', 'd4444444-4444-4444-4444-444444444444', '{"sub":"d4444444-4444-4444-4444-444444444444","email":"dana@test.com"}', 'email', now(), now(), now()),
  ('e5555555-5555-5555-5555-555555555555', 'e5555555-5555-5555-5555-555555555555', 'e5555555-5555-5555-5555-555555555555', '{"sub":"e5555555-5555-5555-5555-555555555555","email":"eli@test.com"}', 'email', now(), now(), now()),
  ('f6666666-6666-6666-6666-666666666666', 'f6666666-6666-6666-6666-666666666666', 'f6666666-6666-6666-6666-666666666666', '{"sub":"f6666666-6666-6666-6666-666666666666","email":"fiona@test.com"}', 'email', now(), now(), now()),
  ('a7777777-7777-7777-7777-777777777777', 'a7777777-7777-7777-7777-777777777777', 'a7777777-7777-7777-7777-777777777777', '{"sub":"a7777777-7777-7777-7777-777777777777","email":"greg@test.com"}', 'email', now(), now(), now()),
  ('b8888888-8888-8888-8888-888888888888', 'b8888888-8888-8888-8888-888888888888', 'b8888888-8888-8888-8888-888888888888', '{"sub":"b8888888-8888-8888-8888-888888888888","email":"hannah@test.com"}', 'email', now(), now(), now()),
  ('c9999999-9999-9999-9999-999999999999', 'c9999999-9999-9999-9999-999999999999', 'c9999999-9999-9999-9999-999999999999', '{"sub":"c9999999-9999-9999-9999-999999999999","email":"ivan@test.com"}', 'email', now(), now(), now()),
  ('d0000000-0000-0000-0000-000000000000', 'd0000000-0000-0000-0000-000000000000', 'd0000000-0000-0000-0000-000000000000', '{"sub":"d0000000-0000-0000-0000-000000000000","email":"julia@test.com"}', 'email', now(), now(), now())
ON CONFLICT (id) DO NOTHING;

-- Profiles (locations clustered around Sydney, Melbourne, Brisbane)
INSERT INTO profiles (id, display_name, avatar_url, weight_class, belt, stripes, gi_preference, home_gym, location_lat, location_lng, location_city, bio, date_of_birth)
VALUES
  ('a1111111-1111-1111-1111-111111111111', 'Alice Armbar', NULL, 'feather', 'purple', 3, 'gi', 'Gracie Barra Sydney', -33.8688, 151.2093, 'Sydney, NSW', 'Spider guard enthusiast. Love competing on weekends. Always looking for new rolling partners!', '1995-03-15'),
  ('b2222222-2222-2222-2222-222222222222', 'Bob Berimbolo', NULL, 'light', 'brown', 1, 'nogi', 'ATOS Melbourne', -37.8136, 144.9631, 'Melbourne, VIC', 'Wrestling background. Moved to BJJ 6 years ago. Leg locks are my thing.', '1992-07-22'),
  ('c3333333-3333-3333-3333-333333333333', 'Charlie Choke', NULL, 'middle', 'blue', 4, 'both', '10th Planet Brisbane', -27.4705, 153.0260, 'Brisbane, QLD', 'No-gi specialist but training gi to improve my game. Friendly rolls only!', '1998-11-08'),
  ('d4444444-4444-4444-4444-444444444444', 'Dana DeLaRiva', NULL, 'light_feather', 'black', 0, 'gi', 'Checkmat Sydney', -33.8755, 151.2070, 'Sydney, NSW', 'Competing since 2010. Open to teaching and drilling with all levels. OSS!', '1988-01-30'),
  ('e5555555-5555-5555-5555-555555555555', 'Eli Ezekiel', NULL, 'heavy', 'white', 3, 'both', 'UFC Gym Melbourne', -37.8100, 144.9700, 'Melbourne, VIC', 'Just started 6 months ago and totally hooked. Looking for patient training partners.', '2000-05-17'),
  ('f6666666-6666-6666-6666-666666666666', 'Fiona Footlock', NULL, 'medium_heavy', 'purple', 1, 'nogi', 'Absolute MMA Melbourne', -37.8200, 144.9550, 'Melbourne, VIC', 'Catch wrestling background. Submission hunter. Down to drill or spar anytime.', '1993-09-03'),
  ('a7777777-7777-7777-7777-777777777777', 'Greg Guillotine', NULL, 'super_heavy', 'blue', 2, 'gi', 'Gracie Humaita Sydney', -33.8600, 151.2150, 'Sydney, NSW', 'Former rugby player turned BJJ addict. Pressure passer. Heavy top game.', '1990-12-25'),
  ('b8888888-8888-8888-8888-888888888888', 'Hannah Half-Guard', NULL, 'rooster', 'brown', 2, 'both', 'Alliance Brisbane', -27.4650, 153.0300, 'Brisbane, QLD', '8 years on the mats. Half guard is home. Comp team member.', '1991-04-12'),
  ('c9999999-9999-9999-9999-999999999999', 'Ivan Imanari', NULL, 'light', 'purple', 0, 'nogi', 'Absolute MMA Sydney', -33.8800, 151.2000, 'Sydney, NSW', 'Leg lock specialist. ADCC trials competitor. Looking for high-level rolls.', '1996-08-19'),
  ('d0000000-0000-0000-0000-000000000000', 'Julia Judo', NULL, 'middle', 'blue', 1, 'gi', 'Dominance MMA Melbourne', -37.8050, 144.9800, 'Melbourne, VIC', 'Judo black belt cross-training BJJ. Great takedowns, working on my ground game!', '1997-02-28')
ON CONFLICT (id) DO NOTHING;

-- Filter preferences (generous defaults so everyone sees each other)
INSERT INTO filter_preferences (user_id, min_weight_class, max_weight_class, min_belt, max_belt, gi_preference, max_distance_km)
VALUES
  ('a1111111-1111-1111-1111-111111111111', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100),
  ('b2222222-2222-2222-2222-222222222222', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100),
  ('c3333333-3333-3333-3333-333333333333', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100),
  ('d4444444-4444-4444-4444-444444444444', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100),
  ('e5555555-5555-5555-5555-555555555555', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100),
  ('f6666666-6666-6666-6666-666666666666', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100),
  ('a7777777-7777-7777-7777-777777777777', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100),
  ('b8888888-8888-8888-8888-888888888888', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100),
  ('c9999999-9999-9999-9999-999999999999', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100),
  ('d0000000-0000-0000-0000-000000000000', 'rooster', 'ultra_heavy', 'white', 'black', 'both', 100)
ON CONFLICT (user_id) DO NOTHING;

-- Swipes: mix of mutual matches, one-sided swipes, and left swipes
INSERT INTO swipes (swiper_id, swiped_id, direction) VALUES
  -- Alice <-> Bob: mutual match
  ('a1111111-1111-1111-1111-111111111111', 'b2222222-2222-2222-2222-222222222222', 'right'),
  ('b2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'right'),
  -- Charlie <-> Dana: mutual match
  ('c3333333-3333-3333-3333-333333333333', 'd4444444-4444-4444-4444-444444444444', 'right'),
  ('d4444444-4444-4444-4444-444444444444', 'c3333333-3333-3333-3333-333333333333', 'right'),
  -- Eli -> Fiona: one-sided (Fiona swiped left)
  ('e5555555-5555-5555-5555-555555555555', 'f6666666-6666-6666-6666-666666666666', 'right'),
  ('f6666666-6666-6666-6666-666666666666', 'e5555555-5555-5555-5555-555555555555', 'left'),
  -- Greg -> Hannah: one-sided right (Hannah hasn't swiped yet)
  ('a7777777-7777-7777-7777-777777777777', 'b8888888-8888-8888-8888-888888888888', 'right'),
  -- Hannah <-> Ivan: mutual match
  ('b8888888-8888-8888-8888-888888888888', 'c9999999-9999-9999-9999-999999999999', 'right'),
  ('c9999999-9999-9999-9999-999999999999', 'b8888888-8888-8888-8888-888888888888', 'right'),
  -- Alice <-> Fiona: mutual match (cross-city, both have 100km range)
  ('a1111111-1111-1111-1111-111111111111', 'f6666666-6666-6666-6666-666666666666', 'right'),
  ('f6666666-6666-6666-6666-666666666666', 'a1111111-1111-1111-1111-111111111111', 'right'),
  -- Julia -> Alice: one-sided (Alice hasn't swiped yet)
  ('d0000000-0000-0000-0000-000000000000', 'a1111111-1111-1111-1111-111111111111', 'right'),
  -- Dana swiped left on Eli
  ('d4444444-4444-4444-4444-444444444444', 'e5555555-5555-5555-5555-555555555555', 'left')
ON CONFLICT (swiper_id, swiped_id) DO NOTHING;

-- Profile photos (placeholder URLs - replace with real Supabase Storage URLs when running)
INSERT INTO profile_photos (user_id, photo_url, position) VALUES
  ('a1111111-1111-1111-1111-111111111111', 'https://picsum.photos/seed/alice1/400/600', 0),
  ('a1111111-1111-1111-1111-111111111111', 'https://picsum.photos/seed/alice2/400/600', 1),
  ('b2222222-2222-2222-2222-222222222222', 'https://picsum.photos/seed/bob1/400/600', 0),
  ('b2222222-2222-2222-2222-222222222222', 'https://picsum.photos/seed/bob2/400/600', 1),
  ('b2222222-2222-2222-2222-222222222222', 'https://picsum.photos/seed/bob3/400/600', 2),
  ('c3333333-3333-3333-3333-333333333333', 'https://picsum.photos/seed/charlie1/400/600', 0),
  ('d4444444-4444-4444-4444-444444444444', 'https://picsum.photos/seed/dana1/400/600', 0),
  ('d4444444-4444-4444-4444-444444444444', 'https://picsum.photos/seed/dana2/400/600', 1),
  ('d4444444-4444-4444-4444-444444444444', 'https://picsum.photos/seed/dana3/400/600', 2),
  ('d4444444-4444-4444-4444-444444444444', 'https://picsum.photos/seed/dana4/400/600', 3),
  ('e5555555-5555-5555-5555-555555555555', 'https://picsum.photos/seed/eli1/400/600', 0),
  ('f6666666-6666-6666-6666-666666666666', 'https://picsum.photos/seed/fiona1/400/600', 0),
  ('f6666666-6666-6666-6666-666666666666', 'https://picsum.photos/seed/fiona2/400/600', 1),
  ('a7777777-7777-7777-7777-777777777777', 'https://picsum.photos/seed/greg1/400/600', 0),
  ('a7777777-7777-7777-7777-777777777777', 'https://picsum.photos/seed/greg2/400/600', 1),
  ('b8888888-8888-8888-8888-888888888888', 'https://picsum.photos/seed/hannah1/400/600', 0),
  ('b8888888-8888-8888-8888-888888888888', 'https://picsum.photos/seed/hannah2/400/600', 1),
  ('b8888888-8888-8888-8888-888888888888', 'https://picsum.photos/seed/hannah3/400/600', 2),
  ('c9999999-9999-9999-9999-999999999999', 'https://picsum.photos/seed/ivan1/400/600', 0),
  ('d0000000-0000-0000-0000-000000000000', 'https://picsum.photos/seed/julia1/400/600', 0),
  ('d0000000-0000-0000-0000-000000000000', 'https://picsum.photos/seed/julia2/400/600', 1)
ON CONFLICT (user_id, position) DO NOTHING;

-- Messages: Alice <-> Bob (active conversation)
INSERT INTO messages (match_id, sender_id, content, created_at, read_at)
SELECT m.id, 'a1111111-1111-1111-1111-111111111111',
  'Hey! Saw you train at ATOS. Want to get some rolls in this weekend?',
  now() - interval '3 hours',
  now() - interval '2 hours 50 minutes'
FROM matches m WHERE m.user1_id = 'a1111111-1111-1111-1111-111111111111' AND m.user2_id = 'b2222222-2222-2222-2222-222222222222';

INSERT INTO messages (match_id, sender_id, content, created_at, read_at)
SELECT m.id, 'b2222222-2222-2222-2222-222222222222',
  'For sure! I''m free Saturday arvo. Open mat at my gym starts at 2pm.',
  now() - interval '2 hours 45 minutes',
  now() - interval '2 hours 30 minutes'
FROM matches m WHERE m.user1_id = 'a1111111-1111-1111-1111-111111111111' AND m.user2_id = 'b2222222-2222-2222-2222-222222222222';

INSERT INTO messages (match_id, sender_id, content, created_at, read_at)
SELECT m.id, 'a1111111-1111-1111-1111-111111111111',
  'Perfect! I''ll be there. Fair warning - my spider guard has been feeling dangerous lately 😤',
  now() - interval '2 hours 20 minutes',
  now() - interval '2 hours 10 minutes'
FROM matches m WHERE m.user1_id = 'a1111111-1111-1111-1111-111111111111' AND m.user2_id = 'b2222222-2222-2222-2222-222222222222';

INSERT INTO messages (match_id, sender_id, content, created_at, read_at)
SELECT m.id, 'b2222222-2222-2222-2222-222222222222',
  'Haha good luck with that against my leg locks! See you Saturday 🤙',
  now() - interval '2 hours',
  now() - interval '1 hour 50 minutes'
FROM matches m WHERE m.user1_id = 'a1111111-1111-1111-1111-111111111111' AND m.user2_id = 'b2222222-2222-2222-2222-222222222222';

INSERT INTO messages (match_id, sender_id, content, created_at, read_at)
SELECT m.id, 'a1111111-1111-1111-1111-111111111111',
  'Just to confirm - 2pm at ATOS Melbourne right?',
  now() - interval '30 minutes',
  NULL  -- unread
FROM matches m WHERE m.user1_id = 'a1111111-1111-1111-1111-111111111111' AND m.user2_id = 'b2222222-2222-2222-2222-222222222222';

-- Messages: Charlie <-> Dana (just getting started)
INSERT INTO messages (match_id, sender_id, content, created_at, read_at)
SELECT m.id, 'c3333333-3333-3333-3333-333333333333',
  'Oss! Keen to drill some De La Riva sweeps if you''re down?',
  now() - interval '1 hour',
  now() - interval '55 minutes'
FROM matches m WHERE m.user1_id = 'c3333333-3333-3333-3333-333333333333' AND m.user2_id = 'd4444444-4444-4444-4444-444444444444';

INSERT INTO messages (match_id, sender_id, content, created_at, read_at)
SELECT m.id, 'd4444444-4444-4444-4444-444444444444',
  'Always! That''s literally my thing haha. I''m at Checkmat most evenings. Drop in anytime.',
  now() - interval '50 minutes',
  now() - interval '45 minutes'
FROM matches m WHERE m.user1_id = 'c3333333-3333-3333-3333-333333333333' AND m.user2_id = 'd4444444-4444-4444-4444-444444444444';

INSERT INTO messages (match_id, sender_id, content, created_at, read_at)
SELECT m.id, 'c3333333-3333-3333-3333-333333333333',
  'Sick! Tuesday work? I finish work at 5 so could make it by 6.',
  now() - interval '40 minutes',
  NULL  -- unread
FROM matches m WHERE m.user1_id = 'c3333333-3333-3333-3333-333333333333' AND m.user2_id = 'd4444444-4444-4444-4444-444444444444';

-- Messages: Hannah <-> Ivan (new match, first message)
INSERT INTO messages (match_id, sender_id, content, created_at, read_at)
SELECT m.id, 'c9999999-9999-9999-9999-999999999999',
  'Hey Hannah! Saw you''re Alliance Brisbane - I''ve been wanting to visit. Mind if I drop in for an open mat?',
  now() - interval '10 minutes',
  NULL  -- unread
FROM matches m WHERE m.user1_id = 'b8888888-8888-8888-8888-888888888888' AND m.user2_id = 'c9999999-9999-9999-9999-999999999999';

-- Alice <-> Fiona match has no messages yet (fresh match to test empty chat state)
