/*
  # Adicionar histórico de alterações de meta e período editável

  1. Nova Tabela
    - `meta_cycles_history`
      - `id` (uuid, primary key)
      - `seller_id` (text, referência ao vendedor)
      - `cycle_id` (uuid, referência ao ciclo alterado)
      - `old_period_start` (date, data início anterior)
      - `old_period_end` (date, data fim anterior)
      - `new_period_start` (date, nova data início)
      - `new_period_end` (date, nova data fim)
      - `reason` (text, motivo da alteração)
      - `changed_at` (timestamptz, quando foi alterado)
      - `changed_by` (text, identificação de quem alterou)

  2. Segurança
    - Habilitar RLS na tabela `meta_cycles_history`
    - Políticas para visualizar e criar histórico

  3. Índices
    - Índice em `cycle_id` para queries rápidas
    - Índice em `seller_id` para filtrar por vendedor
*/

-- Criar tabela de histórico de alterações de meta
CREATE TABLE IF NOT EXISTS meta_cycles_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id text NOT NULL,
  cycle_id uuid NOT NULL,
  old_period_start date NOT NULL,
  old_period_end date NOT NULL,
  new_period_start date NOT NULL,
  new_period_end date NOT NULL,
  reason text NOT NULL,
  changed_at timestamptz DEFAULT now(),
  changed_by text NOT NULL
);

-- Habilitar RLS
ALTER TABLE meta_cycles_history ENABLE ROW LEVEL SECURITY;

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_meta_history_cycle_id ON meta_cycles_history(cycle_id);
CREATE INDEX IF NOT EXISTS idx_meta_history_seller_id ON meta_cycles_history(seller_id);
CREATE INDEX IF NOT EXISTS idx_meta_history_changed_at ON meta_cycles_history(changed_at DESC);

-- Políticas RLS (permitir acesso para todos no modo demo)
CREATE POLICY "Permitir SELECT de histórico para todos"
  ON meta_cycles_history FOR SELECT
  USING (true);

CREATE POLICY "Permitir INSERT de histórico para todos"
  ON meta_cycles_history FOR INSERT
  WITH CHECK (true);
