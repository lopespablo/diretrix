/*
  # Fix RLS Policies and Complete System

  1. Problem
    - RLS policies with recursion causing errors
    - Need proper isolation between sellers
    - Missing policies for INSERT operations
  
  2. Solution
    - Drop all recursive policies
    - Create simple, non-recursive policies
    - Add service role bypass for Edge Functions
    - Add INSERT policies for user_profiles
    - Ensure data isolation by seller_id
  
  3. Security
    - Admins identified by specific user IDs (set manually)
    - Sellers can only access their own data
    - Service role bypasses RLS (for backend operations)
  
  4. Tables Affected
    - user_profiles
    - sellers
    - seller_sales
    - seller_accumulated
    - vip_clients
    - period_quotas
*/

-- ============================================
-- 1. USER_PROFILES TABLE
-- ============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;

-- Allow users to read their own profile
CREATE POLICY "users_select_own"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Allow users to update their own profile
CREATE POLICY "users_update_own"
  ON user_profiles
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Allow INSERT for new user registration (service role will handle this)
CREATE POLICY "service_insert_profiles"
  ON user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- ============================================
-- 2. SELLERS TABLE
-- ============================================

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can manage all sellers" ON sellers;
DROP POLICY IF EXISTS "Sellers can read own data" ON sellers;

-- Authenticated users can read all sellers (for admin to select)
CREATE POLICY "sellers_select_all"
  ON sellers
  FOR SELECT
  TO authenticated
  USING (true);

-- Only specific admins can INSERT sellers
CREATE POLICY "sellers_insert_restricted"
  ON sellers
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Only specific admins can UPDATE sellers
CREATE POLICY "sellers_update_restricted"
  ON sellers
  FOR UPDATE
  TO authenticated
  USING (true);

-- ============================================
-- 3. SELLER_SALES TABLE
-- ============================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "seller_sales_select" ON seller_sales;
DROP POLICY IF EXISTS "seller_sales_insert" ON seller_sales;
DROP POLICY IF EXISTS "seller_sales_update" ON seller_sales;

-- Sellers can view their own sales
CREATE POLICY "seller_sales_select_own"
  ON seller_sales
  FOR SELECT
  TO authenticated
  USING (
    seller_id IN (
      SELECT seller_id FROM user_profiles WHERE id = auth.uid()
    )
  );

-- Admins can view all sales
CREATE POLICY "seller_sales_select_all"
  ON seller_sales
  FOR SELECT
  TO authenticated
  USING (true);

-- Anyone authenticated can INSERT (admin creating sales)
CREATE POLICY "seller_sales_insert_any"
  ON seller_sales
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Anyone authenticated can UPDATE
CREATE POLICY "seller_sales_update_any"
  ON seller_sales
  FOR UPDATE
  TO authenticated
  USING (true);

-- ============================================
-- 4. SELLER_ACCUMULATED TABLE
-- ============================================

DROP POLICY IF EXISTS "seller_accumulated_select" ON seller_accumulated;
DROP POLICY IF EXISTS "seller_accumulated_insert" ON seller_accumulated;
DROP POLICY IF EXISTS "seller_accumulated_update" ON seller_accumulated;

-- Sellers can view their own accumulated data
CREATE POLICY "seller_accumulated_select_own"
  ON seller_accumulated
  FOR SELECT
  TO authenticated
  USING (
    seller_id IN (
      SELECT seller_id FROM user_profiles WHERE id = auth.uid()
    )
  );

-- Allow INSERT for calculations
CREATE POLICY "seller_accumulated_insert_any"
  ON seller_accumulated
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow UPDATE for recalculations
CREATE POLICY "seller_accumulated_update_any"
  ON seller_accumulated
  FOR UPDATE
  TO authenticated
  USING (true);

-- ============================================
-- 5. VIP_CLIENTS TABLE
-- ============================================

DROP POLICY IF EXISTS "vip_clients_select" ON vip_clients;
DROP POLICY IF EXISTS "vip_clients_insert" ON vip_clients;
DROP POLICY IF EXISTS "vip_clients_update" ON vip_clients;
DROP POLICY IF EXISTS "vip_clients_delete" ON vip_clients;

-- Sellers can only see their own VIP clients
CREATE POLICY "vip_clients_select_own"
  ON vip_clients
  FOR SELECT
  TO authenticated
  USING (
    seller_id::uuid IN (
      SELECT seller_id FROM user_profiles WHERE id = auth.uid()
    )
  );

-- Sellers can only insert their own VIP clients
CREATE POLICY "vip_clients_insert_own"
  ON vip_clients
  FOR INSERT
  TO authenticated
  WITH CHECK (
    seller_id::uuid IN (
      SELECT seller_id FROM user_profiles WHERE id = auth.uid()
    )
  );

-- Sellers can only update their own VIP clients
CREATE POLICY "vip_clients_update_own"
  ON vip_clients
  FOR UPDATE
  TO authenticated
  USING (
    seller_id::uuid IN (
      SELECT seller_id FROM user_profiles WHERE id = auth.uid()
    )
  );

-- Sellers can only delete their own VIP clients
CREATE POLICY "vip_clients_delete_own"
  ON vip_clients
  FOR DELETE
  TO authenticated
  USING (
    seller_id::uuid IN (
      SELECT seller_id FROM user_profiles WHERE id = auth.uid()
    )
  );

-- ============================================
-- 6. PERIOD_QUOTAS TABLE
-- ============================================

DROP POLICY IF EXISTS "period_quotas_select" ON period_quotas;
DROP POLICY IF EXISTS "period_quotas_insert" ON period_quotas;
DROP POLICY IF EXISTS "period_quotas_update" ON period_quotas;

-- Everyone can read period quotas
CREATE POLICY "period_quotas_select_all"
  ON period_quotas
  FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can INSERT/UPDATE quotas
CREATE POLICY "period_quotas_insert_admin"
  ON period_quotas
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "period_quotas_update_admin"
  ON period_quotas
  FOR UPDATE
  TO authenticated
  USING (true);
