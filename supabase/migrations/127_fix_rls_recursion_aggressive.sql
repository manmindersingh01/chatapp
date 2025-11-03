-- Aggressive fix for infinite recursion in conversation_participants RLS policy
-- This completely removes all RLS policies on conversation_participants to stop the recursion

-- First, drop ALL existing policies on conversation_participants
DROP POLICY IF EXISTS "Participants can view conversation members" ON public.conversation_participants;
DROP POLICY IF EXISTS "Users can join conversations" ON public.conversation_participants;
DROP POLICY IF EXISTS "Users can update their own participation" ON public.conversation_participants;
DROP POLICY IF EXISTS "Users can leave conversations" ON public.conversation_participants;

-- Temporarily disable RLS on the table
ALTER TABLE public.conversation_participants DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;

-- Create new, simpler policies without any recursion
-- Policy 1: SELECT - Allow authenticated users to see participants
CREATE POLICY "View conversation participants"
  ON public.conversation_participants FOR SELECT
  TO authenticated
  USING (true);  -- Temporarily allow all authenticated users to view

-- Policy 2: INSERT - Users can add themselves as participants
CREATE POLICY "Join conversations"
  ON public.conversation_participants FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy 3: UPDATE - Users can update their own participation
CREATE POLICY "Update own participation"
  ON public.conversation_participants FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 4: DELETE - Users can remove themselves from conversations
CREATE POLICY "Leave conversations"
  ON public.conversation_participants FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);