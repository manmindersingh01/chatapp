-- Fix conversation loading issues
-- This adds a dedicated function to get user conversations

-- Drop and recreate cleaner RLS policies for conversation_participants
DROP POLICY IF EXISTS "View participants" ON public.conversation_participants;

-- Create a simple SELECT policy that only checks if user_id matches auth.uid()
-- This is for retrieving user's own participation records
CREATE POLICY "Users can view own participation"
  ON public.conversation_participants FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Create a function to get user's conversations with participants
CREATE OR REPLACE FUNCTION public.get_user_conversations(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER -- Run as DB owner to bypass RLS
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  -- Verify the user is authenticated and matches the requested user_id
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  IF p_user_id != auth.uid() THEN
    RAISE EXCEPTION 'User ID must match authenticated user';
  END IF;
  
  -- Get all conversations for this user
  SELECT jsonb_agg(
    jsonb_build_object(
      'id', c.id,
      'name', c.name,
      'type', c.type,
      'description', c.description,
      'created_by', c.created_by,
      'avatar_url', c.avatar_url,
      'created_at', c.created_at,
      'updated_at', c.updated_at
    )
  ) INTO v_result
  FROM public.conversations c
  JOIN public.conversation_participants cp ON c.id = cp.conversation_id
  WHERE cp.user_id = p_user_id
  ORDER BY c.updated_at DESC;
  
  -- Return empty array if no conversations found
  IF v_result IS NULL THEN
    v_result := '[]'::jsonb;
  END IF;
  
  RETURN v_result;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_user_conversations TO authenticated;