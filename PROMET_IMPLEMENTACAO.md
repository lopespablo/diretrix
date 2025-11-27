# PROMET - Sistema de Comissionamento
## Status da Implementação

### ✅ CONCLUÍDO (50%)

#### 1. **Database Schema Completo** (`create_promet_system_v2`)

**Tabelas criadas:**
- `sellers` - Cadastro de vendedores
- `user_profiles` - Perfis de usuário (admin/seller/cashier)
- `seller_sales` - Vendas diárias por vendedor
- `sales_audit` - Auditoria de alterações
- `period_quotas` - Configuração de períodos e metas
- `seller_accumulated` - Cache de dados acumulados

**Features:**
- ✅ RLS (Row Level Security) completo
- ✅ Policies para admin/seller/cashier
- ✅ Indexes de performance
- ✅ Triggers de updated_at
- ✅ Unique constraints para evitar duplicatas

#### 2. **Lógica de Cálculo de Comissão** (`src/lib/promet.ts`)

**Funções implementadas:**
```typescript
// Cálculo principal
calculateCommission(amount, pieces, attendances, quota)

// Recalcula e atualiza cache
recalculateSellerAccumulated(sellerId, periodId)

// Obtém dados acumulados
getSellerAccumulated(sellerId, periodId)

// Adiciona/atualiza venda (com audit trail)
addOrUpdateSale(sale, userId)

// Deleta venda (com audit trail)
deleteSale(saleId, userId, reason)

// Simula comissão com valores hipotéticos
simulateCommission(current, additional...)

// Obtém período ativo
getActivePeriod(storeId?)
```

**Regras implementadas:**
- ✅ Comissão base (ex: 4,25%)
- ✅ Bônus PA: +0,25% se PA >= threshold
- ✅ Bônus VA: +0,25% se VA >= threshold
- ✅ **Bônus só pago se meta batida**
- ✅ Cálculo PA = peças / atendimentos_vit
- ✅ Cálculo VA = valor / atendimentos_vit
- ✅ Arredondamentos corretos (2 casas decimais R$, 4 casas PA/VA)

---

### 🚧 EM ANDAMENTO (30%)

#### 3. **Sistema de Autenticação**

**Necessário implementar:**
- [ ] Tela de login para vendedores
- [ ] Hook useAuth com Supabase Auth
- [ ] Middleware de proteção de rotas
- [ ] Primeiro login forçar troca de senha
- [ ] Logout e gerenciamento de sessão

**Próximos passos:**
1. Criar `src/hooks/usePrometAuth.ts`
2. Criar `src/pages/PrometLogin.tsx`
3. Criar `src/pages/PrometRegister.tsx` (admin only)
4. Integrar com Supabase Auth

---

### ❌ PENDENTE (20%)

#### 4. **Interface Admin**

**Telas necessárias:**

##### 4.1 Gerenciar Vendedores (`/admin/sellers`)
- [ ] Lista de vendedores (tabela com busca/filtro)
- [ ] Botão "Novo Vendedor"
- [ ] Form: Nome, Loja, Celular, Código
- [ ] Criar usuário + senha inicial
- [ ] Enviar credenciais via WhatsApp (opcional)
- [ ] Editar/desativar vendedor

##### 4.2 Lançar Fechamento (`/admin/daily-sales`)
- [ ] Select vendedor (search/autocomplete)
- [ ] Data (default = hoje)
- [ ] Valor vendido (R$)
- [ ] Peças (integer)
- [ ] Atendimentos com vitória (integer)
- [ ] Derrotas (integer)
- [ ] Observação (textarea)
- [ ] **Modal de confirmação se já existe lançamento na data**
- [ ] Botão "Substituir" / "Adicionar" / "Cancelar"
- [ ] Após salvar: recalcular e mostrar resumo

##### 4.3 Histórico e Edição (`/admin/sales-history`)
- [ ] Filtro por vendedor + período
- [ ] Tabela com todas as vendas
- [ ] Botão "Editar" em cada linha
- [ ] Botão "Estornar" com modal de confirmação
- [ ] Campo "Motivo" obrigatório para edição/estorno
- [ ] Mostrar audit trail (histórico de alterações)

##### 4.4 Configurar Período/Cota (`/admin/periods`)
- [ ] Lista de períodos (atual + futuros + histórico)
- [ ] Botão "Novo Período"
- [ ] Form: Loja, Data Início, Data Fim, Meta (R$)
- [ ] Thresholds: PA mínimo, VA mínimo
- [ ] Comissão base (%)
- [ ] Toggle "Ativo"
- [ ] Validação: não permitir períodos sobrepostos

---

#### 5. **Interface Vendedor (Mobile-First)**

**Tela Principal: Dashboard (`/seller/dashboard`)**

##### Header:
- [ ] Nome do vendedor
- [ ] Loja
- [ ] Período atual (datas)
- [ ] Barra de progresso da meta (%)

##### Cards Principais:
- [ ] **Valor Acumulado** (R$) - destaque grande
- [ ] **Progresso da Meta** (% e valor faltante)
- [ ] **PA** (valor + indicador verde/vermelho)
- [ ] **VA** (valor + indicador verde/vermelho)
- [ ] **Comissão Atual** (base + bônus = total)

##### Detalhamento Comissão:
```
Comissão Base: 4,25%
+ Bônus PA: +0,25% ✅ (ou 🔒 se não liberado)
+ Bônus VA: +0,25% ✅ (ou 🔒 se não liberado)
= Total: 4,75%
Valor: R$ 2.232,50
```

##### Regra Explicada:
```
💡 Como funciona:
- Bônus PA e VA só são pagos se você bater a meta
- Meta atual: R$ 45.000
- Faltam: R$ 2.300 (5 dias restantes)
- PA mínimo: 2,0 (seu PA: 2,2 ✅)
- VA mínimo: R$ 120 (seu VA: R$ 130 ✅)
```

##### Histórico Diário:
- [ ] Lista de vendas (últimos 30 dias)
- [ ] Data, Valor, Peças, Atendimentos
- [ ] Observação (se houver)

##### Simulador:
- [ ] Botão "Simular Venda"
- [ ] Modal com inputs: Valor, Peças, Atendimentos
- [ ] Mostra comissão **antes** e **depois**
- [ ] Indica se liberaria bônus PA/VA

---

#### 6. **Notificações Push/WhatsApp**

**Quando lançar fechamento:**
- [ ] Enviar notificação para vendedor
- [ ] Mensagem: "Seu fechamento do dia X foi lançado: R$ Y. Veja seu painel."
- [ ] Link direto para dashboard

**Quando criar vendedor:**
- [ ] Enviar WhatsApp com credenciais
- [ ] Template: "Olá [Nome], seu usuário foi criado: [user] / [senha]. Acesse: [link]"

---

### 📊 **Exemplos de Cálculo (já implementados)**

#### Exemplo 1: Meta batida, PA e VA ok
```
Acumulado: R$ 47.000
Meta: R$ 45.000 → ✅ meta_ok
Peças: 110 / Atend: 50 → PA = 2,2 (min 2,0) → ✅ pa_ok
Valor/Atend: R$ 130 (min R$ 120) → ✅ va_ok

Comissão:
Base: 4,25%
+ Bônus PA: +0,25%
+ Bônus VA: +0,25%
= Total: 4,75%
Valor: R$ 2.232,50
```

#### Exemplo 2: Meta batida, só PA ok
```
Acumulado: R$ 45.500
Meta: R$ 45.000 → ✅ meta_ok
PA: 2,2 → ✅ pa_ok
VA: R$ 110 (min R$ 120) → ❌ va_nok

Comissão:
Base: 4,25%
+ Bônus PA: +0,25%
+ Bônus VA: 0 (não liberado)
= Total: 4,50%
Valor: R$ 2.047,50
```

#### Exemplo 3: Meta NÃO batida (PA e VA ok)
```
Acumulado: R$ 43.000
Meta: R$ 45.000 → ❌ meta_nok
PA: 2,2 → ✅ pa_ok
VA: R$ 130 → ✅ va_ok

Comissão:
Base: 4,25%
+ Bônus PA: 0 (meta não batida 🔒)
+ Bônus VA: 0 (meta não batida 🔒)
= Total: 4,25%
Valor: R$ 1.827,50
```

---

### 🛠️ **Como Continuar a Implementação**

#### Passo 1: Autenticação (1-2 horas)
```bash
# Criar arquivos:
src/hooks/usePrometAuth.ts
src/pages/PrometLogin.tsx
```

#### Passo 2: Admin - Cadastrar Vendedor (2 horas)
```bash
src/pages/admin/SellerManagement.tsx
src/components/promet/SellerForm.tsx
```

#### Passo 3: Admin - Lançar Fechamento (2 horas)
```bash
src/pages/admin/DailySales.tsx
src/components/promet/SaleForm.tsx
```

#### Passo 4: Dashboard Vendedor (3 horas)
```bash
src/pages/seller/PrometDashboard.tsx
src/components/promet/CommissionCard.tsx
src/components/promet/ProgressBar.tsx
src/components/promet/Simulator.tsx
```

#### Passo 5: Configuração de Períodos (1 hora)
```bash
src/pages/admin/PeriodConfig.tsx
```

#### Passo 6: Notificações (opcional, 1 hora)
```bash
# Integrar com sistema de push existente
# Adicionar templates de mensagens
```

---

### 📝 **SQL Query Úteis (para testes)**

#### Criar período de teste:
```sql
INSERT INTO period_quotas (
  store_id, period_start, period_end, quota_amount,
  pa_threshold, va_threshold, commission_base_pct, active
) VALUES (
  'loja-01', '2025-01-01', '2025-01-31', 45000.00,
  2.0, 120.0, 4.25, true
);
```

#### Criar vendedor de teste:
```sql
INSERT INTO sellers (name, store_id, code, phone)
VALUES ('João Silva', 'loja-01', 'V001', '11999999999');
```

#### Criar profile de admin:
```sql
-- Após criar usuário via Supabase Auth
INSERT INTO user_profiles (id, user_type)
VALUES ('[user_id_from_auth]', 'admin');
```

#### Lançar venda de teste:
```sql
INSERT INTO seller_sales (
  seller_id, sale_date, amount, pieces, successful_attendances, defeats
) VALUES (
  '[seller_id]', '2025-01-15', 2500.00, 15, 8, 2
);
```

#### Ver acumulado calculado:
```sql
SELECT * FROM seller_accumulated WHERE seller_id = '[seller_id]';
```

---

### 🔒 **Segurança Implementada**

- ✅ RLS habilitado em todas as tabelas
- ✅ Admins veem tudo
- ✅ Vendedores veem apenas seus dados
- ✅ Cashiers podem lançar vendas mas não editar configurações
- ✅ Audit trail completo (quem alterou, quando, antes/depois)
- ✅ Unique constraints para evitar duplicatas
- ✅ Validações de dados no TypeScript

---

### 🚀 **Para Deploy em Produção**

1. **Executar migration no Supabase**
   - ✅ Já executada: `create_promet_system_v2`

2. **Criar primeiro admin**
   ```sql
   -- No Supabase Dashboard → Authentication → Users → Create User
   -- Email: admin@loja.com
   -- Senha: [senha segura]

   -- Depois no SQL Editor:
   INSERT INTO user_profiles (id, user_type)
   VALUES ('[user_id_from_auth]', 'admin');
   ```

3. **Criar período inicial**
   ```sql
   INSERT INTO period_quotas (...)
   VALUES (...); -- conforme exemplo acima
   ```

4. **Configurar variáveis de ambiente**
   ```env
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```

5. **Build e deploy**
   ```bash
   npm run build
   # Deploy no Vercel/Netlify
   ```

---

### 📞 **Próxima Ação Recomendada**

Eu recomendo implementar na seguinte ordem:

1. **Login (essencial)** - sem isso nada funciona
2. **Cadastrar Vendedor (admin)** - para criar usuários
3. **Lançar Fechamento (admin)** - funcionalidade core
4. **Dashboard Vendedor** - para vendedores verem seus dados
5. **Simulador** - motivação extra
6. **Notificações** - engajamento

**Deseja que eu implemente qual parte agora?**

Opções:
A) Login completo (useAuth + telas)
B) Admin - Cadastrar Vendedor
C) Admin - Lançar Fechamento
D) Dashboard Vendedor completo
E) Todas as acima (vai levar ~3 horas, posso fazer por partes)

**Ou prefere que eu finalize o sistema PWA/notificações atual antes?**
