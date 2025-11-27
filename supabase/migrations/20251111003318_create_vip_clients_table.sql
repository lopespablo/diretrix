/*
  # Criar tabela de Clientes VIP

  1. Nova Tabela
    - `vip_clients`
      - `id` (uuid, primary key)
      - `seller_id` (text, referência ao vendedor)
      - `name` (text, nome completo do cliente)
      - `phone` (text, telefone formatado)
      - `birthday` (date, data de aniversário opcional)
      - `preferences` (text, preferências de compra)
      - `notes` (text, observações gerais)
      - `created_at` (timestamptz, data de criação)
      - `updated_at` (timestamptz, data de atualização)

  2. Segurança
    - Habilitar RLS na tabela `vip_clients`
    - Políticas para CRUD completo por vendedor

  3. Índices
    - Índice em `seller_id` para queries rápidas
    - Índice em `phone` para busca e validação de duplicidade
*/

-- Criar tabela de clientes VIP
CREATE TABLE IF NOT EXISTS vip_clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id text NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  birthday date,
  preferences text DEFAULT '',
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE vip_clients ENABLE ROW LEVEL SECURITY;

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_vip_clients_seller_id ON vip_clients(seller_id);
CREATE INDEX IF NOT EXISTS idx_vip_clients_phone ON vip_clients(phone);
CREATE INDEX IF NOT EXISTS idx_vip_clients_created_at ON vip_clients(created_at DESC);

-- Políticas RLS
CREATE POLICY "Vendedor pode ver seus próprios VIPs"
  ON vip_clients FOR SELECT
  TO authenticated
  USING (seller_id = current_user);

CREATE POLICY "Vendedor pode criar seus VIPs"
  ON vip_clients FOR INSERT
  TO authenticated
  WITH CHECK (seller_id = current_user);

CREATE POLICY "Vendedor pode atualizar seus VIPs"
  ON vip_clients FOR UPDATE
  TO authenticated
  USING (seller_id = current_user)
  WITH CHECK (seller_id = current_user);

CREATE POLICY "Vendedor pode deletar seus VIPs"
  ON vip_clients FOR DELETE
  TO authenticated
  USING (seller_id = current_user);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_vip_clients_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_vip_clients_updated_at_trigger
  BEFORE UPDATE ON vip_clients
  FOR EACH ROW
  EXECUTE FUNCTION update_vip_clients_updated_at();
