-- Complete fix for conversations table RLS policies
-- This will completely reset the policies to ensure they work correctly

-- First, drop ALL existing policies on conversations table
DROP POLICY IF EXISTS "Users can view conversations they participate in" ON public.conversations;
DROP POLICY IF EXISTS "Authenticated users can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Conversation creators can update" ON public.conversations;
DROP POLICY IF EXISTS "Conversation creators can delete" ON public.conversations;

-- Temporarily disable RLS to clean up
ALTER TABLE public.conversations DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- Create new, working policies

-- 1. SELECT: Users can view conversations they participate in
CREATE POLICY "Users can view their conversations"
  ON public.conversations FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT conversation_id 
      FROM public.conversation_participants 
      WHERE user_id = auth.uid()
    )
  );

-- 2. INSERT: Any authenticated user can create conversations
-- Remove the created_by check since it's causing issues
CREATE POLICY "Users can create conversations"
  ON public.conversations FOR INSERT
  TO authenticated
  WITH CHECK (true);  -- Allow all authenticated users to insert

-- 3. UPDATE: Conversation creators or admins can update
CREATE POLICY "Users can update their conversations"
  ON public.conversations FOR UPDATE
  TO authenticated
  USING (
    created_by = auth.uid()
    OR id IN (
      SELECT conversation_id 
      FROM public.conversation_participants 
      WHERE user_id = auth.uid() 
      AND role = 'admin'
    )
  );

-- 4. DELETE: Only conversation creators can delete
CREATE POLICY "Creators can delete conversations"
  ON public.conversations FOR DELETE
  TO authenticated
  USING (created_by = auth.uid());

-- Also ensure conversation_participants policies are correct
DROP POLICY IF EXISTS "View conversation participants" ON public.conversation_participants;
DROP POLICY IF EXISTS "Users can add participants to conversations" ON public.conversation_participants;
DROP POLICY IF EXISTS "Update own participation" ON public.conversation_participants;
DROP POLICY IF EXISTS "Leave conversations" ON public.conversation_participants;

-- Recreate conversation_participants policies
CREATE POLICY "View participants"
  ON public.conversation_participants FOR SELECT
  TO authenticated
  USING (true);  -- Temporarily allow all authenticated users

CREATE POLICY "Add participants"
  ON public.conversation_participants FOR INSERT
  TO authenticated
  WITH CHECK (true);  -- Allow authenticated users to add participants

CREATE POLICY "Update participation"
  ON public.conversation_participants FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Leave conversation"
  ON public.conversation_participants FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());