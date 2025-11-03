-- Fix for SQL error in get_user_conversations function
-- Error: "column "c.updated_at" must appear in the GROUP BY clause or be used in an aggregate function"

-- Drop and recreate the function with the correct GROUP BY clause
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
  -- We'll use a different approach to avoid the GROUP BY error
  WITH user_conversations AS (
    SELECT DISTINCT c.*
    FROM public.conversations c
    JOIN public.conversation_participants cp ON c.id = cp.conversation_id
    WHERE cp.user_id = p_user_id
    ORDER BY c.updated_at DESC
  )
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
  )
  INTO v_result
  FROM user_conversations c;
  
  -- Return empty array if no conversations found
  IF v_result IS NULL THEN
    v_result := '[]'::jsonb;
  END IF;
  
  RETURN v_result;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.get_user_conversations TO authenticated;