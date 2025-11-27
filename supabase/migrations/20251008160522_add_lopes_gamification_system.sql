/*
  # L.O.P.E.S Gamification System Extension

  ## Overview
  Adds new tables for PA/VA tracking, badges, and enhanced gincanas system.

  ## New Tables

  ### 1. `atendimentos`
  - `id` (uuid, primary key) - Service unique identifier
  - `seller_id` (uuid) - Reference to users (seller)
  - `client_name` (text) - Client name
  - `type` (text) - Type: 'PA' or 'VA'
  - `status` (text) - Status: 'pending', 'converted', 'lost'
  - `value` (numeric) - Deal value if converted
  - `date` (date) - Service date
  - `notes` (text) - Additional notes
  - `created_at` (timestamptz) - Creation timestamp

  ### 2. `monthly_quotas`
  - `id` (uuid, primary key) - Quota unique identifier
  - `seller_id` (uuid) - Reference to users (seller)
  - `month` (text) - Month/Year (e.g., "2025-10")
  - `pa_quota` (integer) - PA monthly quota
  - `va_quota` (integer) - VA monthly quota
  - `created_at` (timestamptz) - Creation date

  ### 3. `gincanas`
  - `id` (uuid, primary key) - Competition unique identifier
  - `company_id` (uuid) - Reference to company
  - `title` (text) - Competition title
  - `description` (text) - Description
  - `start_date` (date) - Start date
  - `end_date` (date) - End date
  - `prize` (text) - Prize description
  - `metric` (text) - Metric: 'pa', 'va', 'conversions', 'score'
  - `active` (boolean) - Is active
  - `created_at` (timestamptz) - Creation timestamp

  ### 4. `badges`
  - `id` (uuid, primary key) - Badge unique identifier
  - `seller_id` (uuid) - Reference to seller
  - `month` (text) - Month earned
  - `badge_type` (text) - Type: 'bronze', 'silver', 'gold', 'diamond'
  - `earned_at` (timestamptz) - When earned

  ## Security
  - Enable RLS on all tables
  - Sellers can manage own data
  - Owners can view/manage company data
*/

-- Create atendimentos table
CREATE TABLE IF NOT EXISTS atendimentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  client_name text NOT NULL,
  type text NOT NULL CHECK (type IN ('PA', 'VA')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'converted', 'lost')),
  value numeric DEFAULT 0,
  date date DEFAULT CURRENT_DATE,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE atendimentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers can manage own atendimentos"
  ON atendimentos FOR ALL
  TO authenticated
  USING (seller_id = auth.uid())
  WITH CHECK (seller_id = auth.uid());

CREATE POLICY "Owners can view company atendimentos"
  ON atendimentos FOR SELECT
  TO authenticated
  USING (
    seller_id IN (
      SELECT id FROM users WHERE company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
      )
    )
  );

-- Create monthly_quotas table
CREATE TABLE IF NOT EXISTS monthly_quotas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  month text NOT NULL,
  pa_quota integer DEFAULT 0,
  va_quota integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(seller_id, month)
);

ALTER TABLE monthly_quotas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers can read own monthly quotas"
  ON monthly_quotas FOR SELECT
  TO authenticated
  USING (seller_id = auth.uid());

CREATE POLICY "Owners can manage company monthly quotas"
  ON monthly_quotas FOR ALL
  TO authenticated
  USING (
    seller_id IN (
      SELECT id FROM users WHERE company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
      )
    )
  )
  WITH CHECK (
    seller_id IN (
      SELECT id FROM users WHERE company_id IN (
        SELECT company_id FROM users WHERE id = auth.uid() AND role = 'owner'
      )
    )
  );

-- Create gincanas table
CREATE TABLE IF NOT EXISTS gincanas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text,
  start_date date NOT NULL,
  end_date date NOT NULL,
  prize text,
  metric text DEFAULT 'score' CHECK (metric IN ('pa', 'va', 'conversions', 'score')),
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE gincanas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read company gincanas"
  ON gincanas FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Owners can manage company gincanas"
  ON gincanas FOR ALL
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

-- Create badges table
CREATE TABLE IF NOT EXISTS badges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  month text NOT NULL,
  badge_type text NOT NULL CHECK (badge_type IN ('bronze', 'silver', 'gold', 'diamond')),
  earned_at timestamptz DEFAULT now(),
  UNIQUE(seller_id, month)
);

ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers can read own badges"
  ON badges FOR SELECT
  TO authenticated
  USING (seller_id = auth.uid());

CREATE POLICY "Everyone can read all badges"
  ON badges FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can insert badges"
  ON badges FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_atendimentos_seller_id ON atendimentos(seller_id);
CREATE INDEX IF NOT EXISTS idx_atendimentos_date ON atendimentos(date);
CREATE INDEX IF NOT EXISTS idx_atendimentos_type ON atendimentos(type);
CREATE INDEX IF NOT EXISTS idx_atendimentos_status ON atendimentos(status);
CREATE INDEX IF NOT EXISTS idx_monthly_quotas_seller_id ON monthly_quotas(seller_id);
CREATE INDEX IF NOT EXISTS idx_monthly_quotas_month ON monthly_quotas(month);
CREATE INDEX IF NOT EXISTS idx_gincanas_company_id ON gincanas(company_id);
CREATE INDEX IF NOT EXISTS idx_gincanas_active ON gincanas(active);
CREATE INDEX IF NOT EXISTS idx_badges_seller_id ON badges(seller_id);
CREATE INDEX IF NOT EXISTS idx_badges_month ON badges(month);
