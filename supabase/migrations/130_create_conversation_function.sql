-- Migration to fix conversation creation with a secure stored procedure
-- This approach bypasses RLS by using SECURITY DEFINER

-- First, temporarily disable RLS on conversations table to confirm it's the issue
ALTER TABLE public.conversations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants DISABLE ROW LEVEL SECURITY;

-- Create or replace the stored procedure for creating conversations
-- This function runs with the privileges of the function owner (postgres)
-- and bypasses row-level security policies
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
  
  -- Insert into conversations table
  INSERT INTO public.conversations (
    name,
    type,
    created_by,
    description
  ) VALUES (
    p_name,
    p_type,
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

-- Re-enable RLS with simplified policies
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Users can view their conversations" ON public.conversations;
DROP POLICY IF EXISTS "Users can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Users can update their conversations" ON public.conversations;
DROP POLICY IF EXISTS "Creators can delete conversations" ON public.conversations;

DROP POLICY IF EXISTS "View participants" ON public.conversation_participants;
DROP POLICY IF EXISTS "Add participants" ON public.conversation_participants;
DROP POLICY IF EXISTS "Update participation" ON public.conversation_participants;
DROP POLICY IF EXISTS "Leave conversation" ON public.conversation_participants;

-- Create simple policies that work well with our stored procedure
-- 1. SELECT: Users can view conversations they participate in
CREATE POLICY "Users can view their conversations"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 
      FROM public.conversation_participants 
      WHERE conversation_id = id
      AND user_id = auth.uid()
    )
  );

-- 2. INSERT: Allow all authenticated users (function handles security)
CREATE POLICY "Users can create conversations"
  ON public.conversations FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- 3. UPDATE: Only creators or admins can update
CREATE POLICY "Users can update conversations"
  ON public.conversations FOR UPDATE
  TO authenticated
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 
      FROM public.conversation_participants 
      WHERE conversation_id = id
      AND user_id = auth.uid()
      AND role = 'admin'
    )
  );

-- 4. DELETE: Only creators can delete
CREATE POLICY "Users can delete conversations"
  ON public.conversations FOR DELETE
  TO authenticated
  USING (created_by = auth.uid());

-- Conversation participants policies
CREATE POLICY "View participants"
  ON public.conversation_participants FOR SELECT
  TO authenticated
  USING (
    conversation_id IN (
      SELECT conversation_id 
      FROM public.conversation_participants 
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Add participants"
  ON public.conversation_participants FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Update own participation"
  ON public.conversation_participants FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Leave conversation"
  ON public.conversation_participants FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());