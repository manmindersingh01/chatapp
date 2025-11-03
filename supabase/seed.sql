-- =====================================================
-- SEED DATA FOR CHAT APP
-- =====================================================

-- User 1: Alice
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'authenticated',
  'authenticated',
  'alice@example.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, email, username, display_name, bio, status, theme_preference)
VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'alice@example.com',
  'alice_wonder',
  'Alice Wonder',
  '✨ Living my best life | Coffee addict ☕ | Dog mom 🐕',
  'online',
  'dark'
) ON CONFLICT (id) DO NOTHING;

-- User 2: Bob
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'authenticated',
  'authenticated',
  'bob@example.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, email, username, display_name, bio, status, theme_preference)
VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'bob@example.com',
  'bob_builder',
  'Bob Builder',
  '🎮 Gamer | 🎵 Music lover | Always vibing',
  'online',
  'dark'
) ON CONFLICT (id) DO NOTHING;

-- User 3: Charlie
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'authenticated',
  'authenticated',
  'charlie@example.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, email, username, display_name, bio, status, theme_preference)
VALUES (
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  'charlie@example.com',
  'charlie_cool',
  'Charlie Cool',
  '🌈 Artist | 📸 Photography | Adventure seeker 🏔️',
  'away',
  'dark'
) ON CONFLICT (id) DO NOTHING;

-- User 4: Diana
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'authenticated',
  'authenticated',
  'diana@example.com',
  crypt('password123', gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, email, username, display_name, bio, status, theme_preference)
VALUES (
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  'diana@example.com',
  'diana_dance',
  'Diana Dance',
  '💃 Dancer | 🎬 Content creator | Spreading positivity ✨',
  'online',
  'dark'
) ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- CONVERSATIONS
-- =====================================================

-- Direct conversation: Alice <-> Bob
INSERT INTO public.conversations (id, type, created_by, created_at)
VALUES (
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
  'direct',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  NOW() - interval '2 days'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.conversation_participants (conversation_id, user_id, joined_at)
VALUES
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', NOW() - interval '2 days'),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', NOW() - interval '2 days')
ON CONFLICT (conversation_id, user_id) DO NOTHING;

-- Direct conversation: Alice <-> Charlie
INSERT INTO public.conversations (id, type, created_by, created_at)
VALUES (
  'ffffffff-ffff-ffff-ffff-ffffffffffff',
  'direct',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  NOW() - interval '1 day'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.conversation_participants (conversation_id, user_id, joined_at)
VALUES
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', NOW() - interval '1 day'),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'cccccccc-cccc-cccc-cccc-cccccccccccc', NOW() - interval '1 day')
ON CONFLICT (conversation_id, user_id) DO NOTHING;

-- Group conversation: Squad Goals
INSERT INTO public.conversations (id, name, type, description, created_by, created_at)
VALUES (
  'fadecafe-fade-cafe-fade-cafefadecafe',
  'Squad Goals 🔥',
  'group',
  'The coolest crew on the app',
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  NOW() - interval '3 days'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.conversation_participants (conversation_id, user_id, role, joined_at)
VALUES
  ('fadecafe-fade-cafe-fade-cafefadecafe', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'admin', NOW() - interval '3 days'),
  ('fadecafe-fade-cafe-fade-cafefadecafe', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'member', NOW() - interval '3 days'),
  ('fadecafe-fade-cafe-fade-cafefadecafe', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'member', NOW() - interval '3 days'),
  ('fadecafe-fade-cafe-fade-cafefadecafe', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'member', NOW() - interval '2 days')
ON CONFLICT (conversation_id, user_id) DO NOTHING;

-- =====================================================
-- MESSAGES
-- =====================================================

-- Messages in Alice <-> Bob conversation
INSERT INTO public.messages (id, conversation_id, user_id, content, message_type, created_at)
VALUES
  ('aaaacccc-1111-1111-1111-111111111111', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Hey Bob! How''s it going? 👋', 'text', NOW() - interval '2 days'),
  ('bbbbcccc-2222-2222-2222-222222222222', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Alice! I''m doing great! Just finished that new game 🎮', 'text', NOW() - interval '2 days' + interval '5 minutes'),
  ('ccccdddd-3333-3333-3333-333333333333', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Nice! Which one?', 'text', NOW() - interval '2 days' + interval '10 minutes'),
  ('ddddeeee-4444-4444-4444-444444444444', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'That new RPG everyone''s talking about. It''s AMAZING! 🔥', 'text', NOW() - interval '2 days' + interval '12 minutes'),
  ('eeeeffff-5555-5555-5555-555555555555', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'I need to check it out! Send me the link?', 'text', NOW() - interval '1 hour')
ON CONFLICT (id) DO NOTHING;

-- Messages in Alice <-> Charlie conversation
INSERT INTO public.messages (id, conversation_id, user_id, content, message_type, created_at)
VALUES
  ('ffff1111-6666-6666-6666-666666666666', 'ffffffff-ffff-ffff-ffff-ffffffffffff', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Charlie! Your latest photos are incredible! 📸', 'text', NOW() - interval '1 day'),
  ('aaaa2222-7777-7777-7777-777777777777', 'ffffffff-ffff-ffff-ffff-ffffffffffff', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Thanks Alice! 🙏 Took them at sunrise yesterday', 'text', NOW() - interval '1 day' + interval '3 minutes'),
  ('bbbb3333-8888-8888-8888-888888888888', 'ffffffff-ffff-ffff-ffff-ffffffffffff', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'The colors are so vibrant! What camera do you use?', 'text', NOW() - interval '1 day' + interval '5 minutes')
ON CONFLICT (id) DO NOTHING;

-- Messages in Squad Goals group
INSERT INTO public.messages (id, conversation_id, user_id, content, message_type, created_at)
VALUES
  ('cccc4444-9999-9999-9999-999999999999', 'fadecafe-fade-cafe-fade-cafefadecafe', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Welcome to the squad everyone! 🎉', 'text', NOW() - interval '3 days'),
  ('dddd5555-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'fadecafe-fade-cafe-fade-cafefadecafe', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Let''s gooo! 🚀', 'text', NOW() - interval '3 days' + interval '1 minute'),
  ('eeee6666-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'fadecafe-fade-cafe-fade-cafefadecafe', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 'Excited to be here! 🌟', 'text', NOW() - interval '3 days' + interval '2 minutes'),
  ('ffff7777-cccc-cccc-cccc-cccccccccccc', 'fadecafe-fade-cafe-fade-cafefadecafe', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'This is gonna be epic! 💃', 'text', NOW() - interval '2 days'),
  ('aaaa8888-dddd-dddd-dddd-dddddddddddd', 'fadecafe-fade-cafe-fade-cafefadecafe', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Who''s up for a video call tonight? 📹', 'text', NOW() - interval '4 hours'),
  ('bbbb9999-eeee-eeee-eeee-eeeeeeeeeeee', 'fadecafe-fade-cafe-fade-cafefadecafe', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'I''m in! What time?', 'text', NOW() - interval '3 hours'),
  ('ccccaaaa-ffff-ffff-ffff-ffffffffffff', 'fadecafe-fade-cafe-fade-cafefadecafe', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Me too! Let''s do 8pm?', 'text', NOW() - interval '2 hours')
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- MESSAGE REACTIONS
-- =====================================================

INSERT INTO public.message_reactions (message_id, user_id, emoji)
VALUES
  ('bbbbcccc-2222-2222-2222-222222222222', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '🔥'),
  ('ddddeeee-4444-4444-4444-444444444444', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '❤️'),
  ('ffff1111-6666-6666-6666-666666666666', 'cccccccc-cccc-cccc-cccc-cccccccccccc', '🙏'),
  ('cccc4444-9999-9999-9999-999999999999', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '🎉'),
  ('cccc4444-9999-9999-9999-999999999999', 'cccccccc-cccc-cccc-cccc-cccccccccccc', '🎉'),
  ('cccc4444-9999-9999-9999-999999999999', 'dddddddd-dddd-dddd-dddd-dddddddddddd', '🎉'),
  ('aaaa8888-dddd-dddd-dddd-dddddddddddd', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '👍'),
  ('aaaa8888-dddd-dddd-dddd-dddddddddddd', 'dddddddd-dddd-dddd-dddd-dddddddddddd', '👍')
ON CONFLICT (message_id, user_id, emoji) DO NOTHING;

-- =====================================================
-- STATUS UPDATES
-- =====================================================

INSERT INTO public.status_updates (id, user_id, content, background_color, text_color, expires_at)
VALUES
  ('aaaaffff-aaaa-bbbb-cccc-ddddeeeeffff', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Living my best life! ✨', '#FF6B9D', '#FFFFFF', NOW() + interval '20 hours'),
  ('bbbbffff-bbbb-cccc-dddd-eeeeffffaaaa', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'New high score! 🎮', '#4ECDC4', '#FFFFFF', NOW() + interval '22 hours'),
  ('ccccffff-cccc-dddd-eeee-ffffaaaabbbb', 'dddddddd-dddd-dddd-dddd-dddddddddddd', 'Dance practice was 🔥', '#FFD93D', '#000000', NOW() + interval '18 hours')
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- STATUS VIEWS
-- =====================================================

INSERT INTO public.status_views (status_id, viewer_id)
VALUES
  ('aaaaffff-aaaa-bbbb-cccc-ddddeeeeffff', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'),
  ('aaaaffff-aaaa-bbbb-cccc-ddddeeeeffff', 'cccccccc-cccc-cccc-cccc-cccccccccccc'),
  ('bbbbffff-bbbb-cccc-dddd-eeeeffffaaaa', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  ('ccccffff-cccc-dddd-eeee-ffffaaaabbbb', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  ('ccccffff-cccc-dddd-eeee-ffffaaaabbbb', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb')
ON CONFLICT (status_id, viewer_id) DO NOTHING;

-- =====================================================
-- USER THEMES
-- =====================================================

INSERT INTO public.user_themes (user_id, theme_name, primary_color, gradient_start, gradient_end, accent_color, chat_bubble_color, is_active)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Sunset Vibes', '#FF6B9D', '#FF6B9D', '#FFA07A', '#FFD93D', '#FF8FB1', true),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Ocean Blue', '#4ECDC4', '#4ECDC4', '#556FB5', '#95E1D3', '#6DD5C3', true),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', 'Purple Dream', '#9B59B6', '#9B59B6', '#E74C3C', '#F39C12', '#AF7AC5', true),
  ('dddddddd-dddd-dddd-dddd-dddddddddddd', 'Neon Nights', '#FFD93D', '#FFD93D', '#FF6BCB', '#6BCB77', '#FFE66D', true)
ON CONFLICT DO NOTHING;