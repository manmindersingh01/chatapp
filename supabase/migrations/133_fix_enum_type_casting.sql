-- Fix for type casting error in create_conversation_with_participants function
-- Error: column "type" is of type conversation_type but expression is of type text

-- Create or replace the function to properly cast enum type
CREATE OR REPLACE FUNCTION public.create_conversation_with_participants(
  p_name text,
  p_type text,
  p_created_by uuid,
  p_description text,
  p_participants jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER -- This is crucial as it allows the function to bypass RLS
SET search_path = public
AS $$
DECLARE
  v_conversation_id uuid;
  v_result jsonb;
  v_participant jsonb;
BEGIN
  -- Verify the user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Verify the creator matches the authenticated user
  IF p_created_by != auth.uid() THEN
    RAISE EXCEPTION 'Created by must match authenticated user';
  END IF;
  
  -- Insert into conversations table with proper enum casting
  INSERT INTO public.conversations (
    name,
    type,  -- This is an enum column
    created_by,
    description
  ) VALUES (
    p_name,
    p_type::conversation_type,  -- Explicitly cast to conversation_type enum
    p_created_by,
    p_description
  )
  RETURNING id INTO v_conversation_id;
  
  -- Add participants
  FOR v_participant IN SELECT * FROM jsonb_array_elements(p_participants)
  LOOP
    INSERT INTO public.conversation_participants (
      conversation_id,
      user_id,
      role
    ) VALUES (
      v_conversation_id,
      (v_participant->>'user_id')::uuid,
      v_participant->>'role'
    );
  END LOOP;
  
  -- Build result with conversation ID and all details
  SELECT jsonb_build_object(
    'id', c.id,
    'name', c.name,
    'type', c.type,
    'created_by', c.created_by,
    'description', c.description,
    'created_at', c.created_at,
    'updated_at', c.updated_at
  ) INTO v_result
  FROM public.conversations c
  WHERE c.id = v_conversation_id;
  
  RETURN v_result;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.create_conversation_with_participants TO authenticated;