-- PROMET Commission System
-- Complete database schema for seller management, sales tracking, and commission calculation

-- Sellers table
CREATE TABLE IF NOT EXISTS sellers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  store_id text,
  phone text,
  code text UNIQUE,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- User profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type text NOT NULL CHECK (user_type IN ('admin', 'seller', 'cashier')),
  seller_id uuid REFERENCES sellers(id) ON DELETE CASCADE,
  must_change_password boolean DEFAULT true,
  last_login timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Daily sales by seller
CREATE TABLE IF NOT EXISTS seller_sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES sellers(id) ON DELETE CASCADE NOT NULL,
  sale_date date NOT NULL,
  amount numeric(12,2) NOT NULL DEFAULT 0,
  pieces integer NOT NULL DEFAULT 0,
  successful_attendances integer NOT NULL DEFAULT 0,
  defeats integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  notes text,
  UNIQUE (seller_id, sale_date)
);

-- Audit trail for sales changes
CREATE TABLE IF NOT EXISTS sales_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid REFERENCES seller_sales(id) ON DELETE CASCADE,
  old_data jsonb,
  new_data jsonb,
  changed_by uuid REFERENCES auth.users(id),
  changed_at timestamptz DEFAULT now(),
  reason text
);

-- Period quotas and thresholds
CREATE TABLE IF NOT EXISTS period_quotas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id text,
  period_start date NOT NULL,
  period_end date NOT NULL,
  quota_amount numeric(12,2) NOT NULL,
  pa_threshold numeric(6,3) NOT NULL DEFAULT 2.0,
  va_threshold numeric(12,2) NOT NULL DEFAULT 120.0,
  commission_base_pct numeric(5,2) NOT NULL DEFAULT 4.25,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Accumulated data cache (for performance)
CREATE TABLE IF NOT EXISTS seller_accumulated (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid REFERENCES sellers(id) ON DELETE CASCADE NOT NULL,
  period_id uuid REFERENCES period_quotas(id) ON DELETE CASCADE NOT NULL,
  accumulated_amount numeric(14,2) DEFAULT 0,
  accumulated_pieces integer DEFAULT 0,
  successful_attendances integer DEFAULT 0,
  pa numeric(8,4) DEFAULT 0,
  va numeric(10,4) DEFAULT 0,
  quota_met boolean DEFAULT false,
  pa_met boolean DEFAULT false,
  va_met boolean DEFAULT false,
  bonus_pct numeric(5,2) DEFAULT 0,
  commission_pct numeric(5,2) DEFAULT 0,
  commission_amount numeric(14,2) DEFAULT 0,
  calculated_at timestamptz DEFAULT now(),
  UNIQUE (seller_id, period_id)
);

-- Enable RLS on all tables
ALTER TABLE sellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE period_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_accumulated ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sellers
CREATE POLICY "Admins can manage all sellers"
  ON sellers FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Sellers can read own data"
  ON sellers FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT seller_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
  );

-- RLS Policies for user_profiles
CREATE POLICY "Admins can manage all profiles"
  ON user_profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid()
      AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Users can read own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- RLS Policies for seller_sales
CREATE POLICY "Admins and cashiers can manage sales"
  ON seller_sales FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.user_type IN ('admin', 'cashier')
    )
  );

CREATE POLICY "Sellers can read own sales"
  ON seller_sales FOR SELECT
  TO authenticated
  USING (
    seller_id IN (
      SELECT seller_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
  );

-- RLS Policies for sales_audit
CREATE POLICY "Admins can read audit trail"
  ON sales_audit FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.user_type = 'admin'
    )
  );

-- RLS Policies for period_quotas
CREATE POLICY "Admins can manage quotas"
  ON period_quotas FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.user_type = 'admin'
    )
  );

CREATE POLICY "All authenticated can read quotas"
  ON period_quotas FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for seller_accumulated
CREATE POLICY "Admins can manage accumulated data"
  ON seller_accumulated FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.user_type = 'admin'
    )
  );

CREATE POLICY "Sellers can read own accumulated data"
  ON seller_accumulated FOR SELECT
  TO authenticated
  USING (
    seller_id IN (
      SELECT seller_id FROM user_profiles
      WHERE user_profiles.id = auth.uid()
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_sellers_code ON sellers(code);
CREATE INDEX IF NOT EXISTS idx_sellers_store ON sellers(store_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_seller ON user_profiles(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_sales_seller ON seller_sales(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_sales_date ON seller_sales(sale_date);
CREATE INDEX IF NOT EXISTS idx_period_quotas_dates ON period_quotas(period_start, period_end);
CREATE INDEX IF NOT EXISTS idx_seller_accumulated_seller ON seller_accumulated(seller_id);
CREATE INDEX IF NOT EXISTS idx_seller_accumulated_period ON seller_accumulated(period_id);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_sellers_updated_at BEFORE UPDATE ON sellers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_seller_sales_updated_at BEFORE UPDATE ON seller_sales
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_period_quotas_updated_at BEFORE UPDATE ON period_quotas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
