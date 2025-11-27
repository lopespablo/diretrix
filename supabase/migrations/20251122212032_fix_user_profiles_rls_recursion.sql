/*
  # Fix User Profiles RLS Recursion

  1. Problem
    - The "Admins can manage all profiles" policy creates infinite recursion
    - It queries user_profiles table within a user_profiles policy check
  
  2. Solution
    - Drop the recursive policy
    - Create simpler policies that don't cause recursion
    - Use direct auth.uid() comparison instead of subqueries
    - Separate SELECT and other operations
  
  3. New Policies
    - Users can read their own profile (no recursion)
    - Users can update their own profile
    - Service role has full access (bypass RLS)
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Admins can manage all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Users can read own profile" ON user_profiles;

-- Create simple, non-recursive policies

-- Allow users to read their own profile
CREATE POLICY "Users can view own profile"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Service role can do everything (used by edge functions)
-- No policy needed - service role bypasses RLS
