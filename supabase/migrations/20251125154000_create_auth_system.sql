/*
  # Sistema de Autenticação DIRETRIX
  
  1. Estrutura:
    - Integração com auth.users do Supabase
    - user_profiles conecta usuários a vendedores
    - Tipos: admin, seller, cashier
    
  2. Tabela user_profiles (já existe, mas vamos garantir):
    - id (FK para auth.users)
    - user_type (admin/seller/cashier)
    - seller_id (FK para sellers, obrigatório se type=seller)
    - must_change_password (boolean)
    - last_login (timestamp)
    
  3. Tabela sellers (já existe, contém info dos vendedores)
    
  4. Políticas RLS:
    - Admin pode ver todos os sellers
    - Seller só vê seus próprios dados
    - Admin pode criar/editar sellers
    - Seller não pode editar sellers
    
  5. Segurança:
    - Senhas gerenciadas pelo auth.users (hash automático)
    - RLS ativo em todas as tabelas
    - Isolamento de dados por seller_id
*/

-- Garantir que user_profiles existe e tem a estrutura certa
-- (já existe na migration anterior, mas vamos garantir campos)
DO $$
BEGIN
  -- Verificar se a coluna must_change_password existe
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' 
    AND column_name = 'must_change_password'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN must_change_password boolean DEFAULT true;
  END IF;

  -- Verificar se a coluna last_login existe
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'user_profiles' 
    AND column_name = 'last_login'
  ) THEN
    ALTER TABLE user_profiles ADD COLUMN last_login timestamptz;
  END IF;
END $$;

-- Políticas RLS para user_profiles
DROP POLICY IF EXISTS "Usuários podem ver seu próprio perfil" ON user_profiles;
DROP POLICY IF EXISTS "Admins podem ver todos os perfis" ON user_profiles;
DROP POLICY IF EXISTS "Admins podem atualizar perfis" ON user_profiles;

CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins podem ver todos os perfis"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Admins podem inserir perfis"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Admins podem atualizar perfis"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

-- Políticas RLS para sellers
DROP POLICY IF EXISTS "Admins podem ver todos sellers" ON sellers;
DROP POLICY IF EXISTS "Sellers podem ver próprio perfil" ON sellers;
DROP POLICY IF EXISTS "Admins podem inserir sellers" ON sellers;
DROP POLICY IF EXISTS "Admins podem atualizar sellers" ON sellers;

CREATE POLICY "Admins podem ver todos sellers"
  ON sellers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Sellers podem ver próprio perfil"
  ON sellers FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.seller_id = sellers.id
    )
  );

CREATE POLICY "Admins podem inserir sellers"
  ON sellers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Admins podem atualizar sellers"
  ON sellers FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

-- Políticas RLS para seller_sales (vendas)
DROP POLICY IF EXISTS "Admins podem ver todas vendas" ON seller_sales;
DROP POLICY IF EXISTS "Sellers veem suas vendas" ON seller_sales;
DROP POLICY IF EXISTS "Admins podem inserir vendas" ON seller_sales;
DROP POLICY IF EXISTS "Admins podem atualizar vendas" ON seller_sales;

CREATE POLICY "Admins podem ver todas vendas"
  ON seller_sales FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Sellers veem suas vendas"
  ON seller_sales FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.seller_id = seller_sales.seller_id
    )
  );

CREATE POLICY "Admins podem inserir vendas"
  ON seller_sales FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Admins podem atualizar vendas"
  ON seller_sales FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

-- Políticas RLS para seller_accumulated
DROP POLICY IF EXISTS "Admins podem ver acumulados" ON seller_accumulated;
DROP POLICY IF EXISTS "Sellers veem seu acumulado" ON seller_accumulated;

CREATE POLICY "Admins podem ver acumulados"
  ON seller_accumulated FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Sellers veem seu acumulado"
  ON seller_accumulated FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.seller_id = seller_accumulated.seller_id
    )
  );

-- Políticas RLS para period_quotas
DROP POLICY IF EXISTS "Admins podem ver quotas" ON period_quotas;
DROP POLICY IF EXISTS "Sellers podem ver quotas" ON period_quotas;
DROP POLICY IF EXISTS "Admins podem inserir quotas" ON period_quotas;
DROP POLICY IF EXISTS "Admins podem atualizar quotas" ON period_quotas;

CREATE POLICY "Admins podem ver quotas"
  ON period_quotas FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Sellers podem ver quotas"
  ON period_quotas FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins podem inserir quotas"
  ON period_quotas FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );

CREATE POLICY "Admins podem atualizar quotas"
  ON period_quotas FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles up
      WHERE up.id = auth.uid() AND up.user_type = 'admin'
    )
  );
