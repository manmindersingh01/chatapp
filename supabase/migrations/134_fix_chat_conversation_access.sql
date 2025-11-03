-- Fix 406 error when accessing individual conversations in Chat.tsx
-- Create stored procedures to bypass RLS for conversation fetching

-- Create a function to get a single conversation safely
CREATE OR REPLACE FUNCTION public.get_single_conversation(p_conversation_id uuid, p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER -- Run as DB owner to bypass RLS
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
  v_is_participant boolean;
BEGIN
  -- Verify the user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Verify the requested user_id matches the authenticated user
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'User ID must match authenticated user';
  END IF;
  
  -- Check if the user is a participant in this conversation
  SELECT EXISTS (
    SELECT 1 
    FROM public.conversation_participants 
    WHERE conversation_id = p_conversation_id 
    AND user_id = p_user_id
  ) INTO v_is_participant;
  
  -- Only allow access if user is a participant
  IF NOT v_is_participant THEN
    RAISE EXCEPTION 'User is not a participant in this conversation';
  END IF;
  
  -- Get the conversation data
  SELECT jsonb_build_object(
    'id', c.id,
    'name', c.name,
    'type', c.type,
    'description', c.description,
    'created_by', c.created_by,
    'avatar_url', c.avatar_url,
    'created_at', c.created_at,
    'updated_at', c.updated_at
  ) INTO v_result
  FROM public.conversations c
  WHERE c.id = p_conversation_id;
  
  IF v_result IS NULL THEN
    RAISE EXCEPTION 'Conversation not found';
  END IF;
  
  RETURN v_result;
END;
$$;

-- Create a function to get messages for a conversation
CREATE OR REPLACE FUNCTION public.get_conversation_messages(p_conversation_id uuid, p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER -- Run as DB owner to bypass RLS
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
  v_is_participant boolean;
BEGIN
  -- Verify the user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Verify the requested user_id matches the authenticated user
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'User ID must match authenticated user';
  END IF;
  
  -- Check if the user is a participant in this conversation
  SELECT EXISTS (
    SELECT 1 
    FROM public.conversation_participants 
    WHERE conversation_id = p_conversation_id 
    AND user_id = p_user_id
  ) INTO v_is_participant;
  
  -- Only allow access if user is a participant
  IF NOT v_is_participant THEN
    RAISE EXCEPTION 'User is not a participant in this conversation';
  END IF;
  
  -- Get the messages
  SELECT jsonb_agg(
    jsonb_build_object(
      'id', m.id,
      'conversation_id', m.conversation_id,
      'user_id', m.user_id,
      'content', m.content,
      'message_type', m.message_type,
      'media_url', m.media_url,
      'media_duration', m.media_duration,
      'reply_to_id', m.reply_to_id,
      'is_edited', m.is_edited,
      'is_deleted', m.is_deleted,
      'created_at', m.created_at,
      'updated_at', m.updated_at
    ) ORDER BY m.created_at ASC
  ) INTO v_result
  FROM public.messages m
  WHERE m.conversation_id = p_conversation_id
  AND m.is_deleted = false;
  
  -- Return empty array if no messages
  IF v_result IS NULL THEN
    v_result := '[]'::jsonb;
  END IF;
  
  RETURN v_result;
END;
$$;

-- Create a function to get participants for a conversation
CREATE OR REPLACE FUNCTION public.get_conversation_participants(p_conversation_id uuid, p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER -- Run as DB owner to bypass RLS
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
  v_is_participant boolean;
BEGIN
  -- Verify the user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Verify the requested user_id matches the authenticated user
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'User ID must match authenticated user';
  END IF;
  
  -- Check if the user is a participant in this conversation
  SELECT EXISTS (
    SELECT 1 
    FROM public.conversation_participants 
    WHERE conversation_id = p_conversation_id 
    AND user_id = p_user_id
  ) INTO v_is_participant;
  
  -- Only allow access if user is a participant
  IF NOT v_is_participant THEN
    RAISE EXCEPTION 'User is not a participant in this conversation';
  END IF;
  
  -- Get the participants with profile data
  SELECT jsonb_agg(
    jsonb_build_object(
      'id', p.id,
      'username', p.username,
      'display_name', p.display_name,
      'avatar_url', p.avatar_url,
      'status', p.status,
      'status_message', p.status_message,
      'last_seen', p.last_seen
    )
  ) INTO v_result
  FROM public.profiles p
  JOIN public.conversation_participants cp ON p.id = cp.user_id
  WHERE cp.conversation_id = p_conversation_id;
  
  -- Return empty array if no participants
  IF v_result IS NULL THEN
    v_result := '[]'::jsonb;
  END IF;
  
  RETURN v_result;
END;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION public.get_single_conversation TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_conversation_messages TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_conversation_participants TO authenticated;