/*
  # L.O.P.E.S MVP Database Schema
  
  ## Overview
  Complete database structure for the L.O.P.E.S sales management and training platform MVP.
  
  ## New Tables
  
  ### 1. `companies` - Company information
  ### 2. `users` - Registered users (sellers and owners)
  ### 3. `leads` - Interested prospects
  ### 4. `sales` - Sales transactions
  ### 5. `quotas` - Daily/weekly quotas for sellers
  ### 6. `rankings` - Ranking positions
  ### 7. `challenges` - Gamification challenges
  ### 8. `challenge_progress` - Seller progress in challenges
  ### 9. `training_modules` - Training content
  ### 10. `training_progress` - Seller training progress
  ### 11. `vip_customers` - VIP customer information
  
  ## Security
  - Enable RLS on all tables
  - Restrictive policies for data access
*/

-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('seller', 'owner')),
  company_id uuid REFERENCES companies(id),
  created_at timestamptz DEFAULT now()
);

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  company text NOT NULL,
  whatsapp text NOT NULL,
  email text NOT NULL,
  interest text NOT NULL CHECK (interest IN ('Treinamento', 'Gestão', 'Ambos')),
  created_at timestamptz DEFAULT now()
);

-- Create sales table
CREATE TABLE IF NOT EXISTS sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES users(id) NOT NULL,
  company_id uuid REFERENCES companies(id) NOT NULL,
  product_name text NOT NULL,
  value decimal(10,2) NOT NULL DEFAULT 0,
  pieces integer NOT NULL DEFAULT 1,
  sale_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Create quotas table
CREATE TABLE IF NOT EXISTS quotas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES users(id) NOT NULL,
  daily_quota decimal(10,2) NOT NULL DEFAULT 0,
  current_value decimal(10,2) NOT NULL DEFAULT 0,
  period_start date NOT NULL,
  period_end date NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create rankings table
CREATE TABLE IF NOT EXISTS rankings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES users(id) NOT NULL,
  company_id uuid REFERENCES companies(id) NOT NULL,
  position integer NOT NULL,
  total_sales decimal(10,2) NOT NULL DEFAULT 0,
  period text NOT NULL CHECK (period IN ('daily', 'weekly')),
  period_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create challenges table
CREATE TABLE IF NOT EXISTS challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  target_value decimal(10,2) NOT NULL,
  reward text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create challenge_progress table
CREATE TABLE IF NOT EXISTS challenge_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id uuid REFERENCES challenges(id) NOT NULL,
  seller_id uuid REFERENCES users(id) NOT NULL,
  current_value decimal(10,2) NOT NULL DEFAULT 0,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create training_modules table
CREATE TABLE IF NOT EXISTS training_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id),
  title text NOT NULL,
  description text NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('video', 'pdf', 'slides')),
  content_url text NOT NULL,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create training_progress table
CREATE TABLE IF NOT EXISTS training_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id uuid REFERENCES training_modules(id) NOT NULL,
  seller_id uuid REFERENCES users(id) NOT NULL,
  completed boolean DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create vip_customers table
CREATE TABLE IF NOT EXISTS vip_customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) NOT NULL,
  name text NOT NULL,
  age integer,
  birthday date,
  preferences text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE rankings ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE vip_customers ENABLE ROW LEVEL SECURITY;

-- Policies for companies
CREATE POLICY "Authenticated users can view their company"
  ON companies FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Policies for users
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Owners can view company users"
  ON users FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  );

-- Policies for leads
CREATE POLICY "Anyone can insert leads"
  ON leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view leads"
  ON leads FOR SELECT
  TO authenticated
  USING (true);

-- Policies for sales
CREATE POLICY "Sellers can view own sales"
  ON sales FOR SELECT
  TO authenticated
  USING (seller_id = auth.uid());

CREATE POLICY "Owners can view company sales"
  ON sales FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  );

CREATE POLICY "Sellers can insert own sales"
  ON sales FOR INSERT
  TO authenticated
  WITH CHECK (seller_id = auth.uid());

-- Policies for quotas
CREATE POLICY "Sellers can view own quotas"
  ON quotas FOR SELECT
  TO authenticated
  USING (seller_id = auth.uid());

CREATE POLICY "Owners can view company quotas"
  ON quotas FOR SELECT
  TO authenticated
  USING (
    seller_id IN (
      SELECT id FROM users WHERE company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
      )
    )
  );

-- Policies for rankings
CREATE POLICY "Users can view company rankings"
  ON rankings FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Policies for challenges
CREATE POLICY "Users can view company challenges"
  ON challenges FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Owners can manage company challenges"
  ON challenges FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  );

CREATE POLICY "Owners can update company challenges"
  ON challenges FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  )
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  );

CREATE POLICY "Owners can delete company challenges"
  ON challenges FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  );

-- Policies for challenge_progress
CREATE POLICY "Sellers can view own challenge progress"
  ON challenge_progress FOR SELECT
  TO authenticated
  USING (seller_id = auth.uid());

CREATE POLICY "Owners can view company challenge progress"
  ON challenge_progress FOR SELECT
  TO authenticated
  USING (
    seller_id IN (
      SELECT id FROM users WHERE company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
      )
    )
  );

-- Policies for training_modules
CREATE POLICY "Users can view training modules"
  ON training_modules FOR SELECT
  TO authenticated
  USING (
    company_id IS NULL OR company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

-- Policies for training_progress
CREATE POLICY "Sellers can view own training progress"
  ON training_progress FOR SELECT
  TO authenticated
  USING (seller_id = auth.uid());

CREATE POLICY "Sellers can update own training progress"
  ON training_progress FOR UPDATE
  TO authenticated
  USING (seller_id = auth.uid())
  WITH CHECK (seller_id = auth.uid());

CREATE POLICY "Sellers can insert own training progress"
  ON training_progress FOR INSERT
  TO authenticated
  WITH CHECK (seller_id = auth.uid());

-- Policies for vip_customers
CREATE POLICY "Users can view company VIP customers"
  ON vip_customers FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Owners can manage company VIP customers"
  ON vip_customers FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  );

CREATE POLICY "Owners can update company VIP customers"
  ON vip_customers FOR UPDATE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  )
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  );

CREATE POLICY "Owners can delete company VIP customers"
  ON vip_customers FOR DELETE
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
    )
  );