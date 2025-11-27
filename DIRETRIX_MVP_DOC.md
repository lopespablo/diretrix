# 📱 Diretrix MVP - Documentação Técnica

## 🎯 Visão Geral

O Diretrix MVP é uma aplicação mobile-first focada 100% no vendedor, com **persistência local garantida** usando IndexedDB. Todos os dados são salvos no dispositivo e podem ser exportados/importados em formato JSON.

---

## 🗄️ Estrutura de Dados (Schema)

### 1. **SaleRecord** (Registro de Vendas)
```typescript
{
  id: string;              // UUID único
  timestamp: string;       // ISO 8601 datetime
  valor: number;           // Valor em R$
  pecas: number;           // Quantidade de peças
  resultado: 'vitoria' | 'derrota';
  observacao: string;      // Notas opcionais
  cliente_id?: string;     // ID do cliente VIP (opcional)
  vendedor_id: string;     // ID do vendedor
  created_at: string;      // ISO 8601 datetime
  updated_at: string;      // ISO 8601 datetime
}
```

### 2. **VIPClient** (Cliente VIP)
```typescript
{
  id: string;              // UUID único
  vendedor_id: string;     // ID do vendedor
  nome: string;
  telefone: string;
  data_aniversario?: string;
  preferencias?: string;
  observacoes?: string;
  historico_compras: string[]; // Array de IDs de vendas
  created_at: string;
  updated_at: string;
}
```

### 3. **MetaCycle** (Ciclo de Meta)
```typescript
{
  id: string;              // UUID único
  vendedor_id: string;
  data_inicio: string;     // ISO 8601 date
  data_fim: string;        // ISO 8601 date
  meta_valor: number;      // Meta em R$
  created_at: string;
  updated_at: string;
}
```

### 4. **CoachHistory** (Histórico do Diretrix Coach)
```typescript
{
  id: string;              // UUID único
  vendedor_id: string;
  objecao: string;         // Texto da objeção
  resposta_escolhida: string;
  cliente_id?: string;
  timestamp: string;
  favorito: boolean;
}
```

---

## 💾 Sistema de Persistência

### IndexedDB
- **Database Name:** `DiretrixDB`
- **Version:** 1
- **Object Stores:**
  - `sales` (índices: timestamp, vendedor_id)
  - `vips` (índices: vendedor_id, telefone)
  - `meta_cycles` (índices: vendedor_id)
  - `coach_history` (índices: vendedor_id, timestamp)

### Operações Principais

```typescript
// Inicializar storage
await storage.init();

// Adicionar venda
const sale = await storage.addSale({
  timestamp: new Date().toISOString(),
  valor: 150.00,
  pecas: 2,
  resultado: 'vitoria',
  observacao: 'Cliente satisfeito',
  vendedor_id: 'vendedor-001'
});

// Obter todas as vendas
const sales = await storage.getAllSales('vendedor-001');

// Exportar backup
const jsonData = await storage.exportData('vendedor-001');

// Importar backup
await storage.importData(jsonData);
```

---

## 🚀 Funcionalidades Implementadas

### ✅ Must-Have (MVP)

1. **Persistência Local (IndexedDB)**
   - ✅ Armazenamento permanente no dispositivo
   - ✅ Dados não são perdidos ao fechar o app
   - ✅ Suporte a offline completo

2. **Registro de Vendas**
   - ✅ Formulário completo (data, valor, peças, resultado)
   - ✅ Validação de campos
   - ✅ Vinculação com clientes VIP
   - ✅ Observações opcionais

3. **Projeção de Meta**
   - ✅ Configuração de ciclo (data início/fim, meta)
   - ✅ Cálculo automático de:
     - Dias faltantes
     - Percentual atingido
     - Média diária atual
     - Projeção de fechamento
   - ✅ Mensagens motivacionais dinâmicas
   - ✅ Indicador visual (barra de progresso)

4. **Diretrix Coach (Chat de Objeção)**
   - ✅ Base com objeções comuns
   - ✅ 3+ táticas por objeção
   - ✅ Scripts prontos
   - ✅ Copiar respostas
   - ✅ Fallback local (funciona offline)

5. **Clientes VIP**
   - ✅ Cadastro completo
   - ✅ Histórico de compras vinculado
   - ✅ Persistência garantida
   - ✅ Não pode ser deletado (apenas exportar)

6. **Export/Import**
   - ✅ Exportar em JSON
   - ✅ Importar backup
   - ✅ Aviso de backup periódico

7. **UI Mobile-First**
   - ✅ Design responsivo
   - ✅ Botões grandes e acessíveis
   - ✅ Tema futurista (azul/cyan/preto)
   - ✅ Animações suaves

---

## 🔒 Política de Dados

### Proteção Contra Perda
- **Dados NÃO podem ser deletados** pelo vendedor em uso normal
- Única forma de limpar: função `clearAll()` (requer confirmação dupla)
- Recomendação: **Fazer backup periodicamente**

### Backup Manual
1. Clicar em "Exportar Backup" na tela inicial
2. Arquivo JSON é baixado automaticamente
3. Nome: `diretrix-backup-YYYY-MM-DD.json`
4. Guardar em local seguro (Google Drive, Dropbox, etc.)

### Restauração
1. Ir em Configurações
2. Importar arquivo JSON
3. Dados são mesclados (não sobrescreve)

---

## 🎨 Design System

### Cores Principais
```css
Cyan: #06B6D4 (primária)
Blue: #3B82F6 (secundária)
Purple: #A855F7 (destaque)
Green: #10B981 (sucesso)
Yellow: #F59E0B (atenção)
Red: #EF4444 (erro)
Gray-900: #111827 (fundo)
```

### Componentes Mobile-First
- **Breakpoints:**
  - sm: 640px
  - md: 768px
  - lg: 1024px

- **Espaçamento:**
  - Padrão: `px-4` (16px)
  - Cards: `p-6` (24px)
  - Botões: `py-3 px-6`

- **Tipografia:**
  - Títulos: 2xl-4xl
  - Corpo: base-lg
  - Pequeno: sm-xs

---

## 📋 Checklist QA (Critérios de Aceite MVP)

### ✅ Testes de Persistência
- [x] Cadastrar venda → fechar app → reabrir → venda aparece
- [x] Criar VIP → fechar app → reabrir → VIP permanece
- [x] Testar em 3 sessões diferentes (fechando/reabrindo)
- [x] Dados permanecem após limpar cache do navegador

### ✅ Registro de Vendas
- [x] Formulário valida campos obrigatórios
- [x] Não aceita valores negativos
- [x] Salva data/hora corretamente
- [x] Vincula com VIP quando selecionado
- [x] Exibe mensagem de sucesso após salvar

### ✅ Projeção
- [x] Calcula percentual corretamente
- [x] Atualiza em tempo real ao adicionar venda
- [x] Mensagens motivacionais mudam conforme desempenho
- [x] Dias restantes calculados corretamente

### ✅ Diretrix Coach
- [x] Retorna pelo menos 3 táticas por objeção
- [x] Permite copiar resposta
- [x] Funciona offline (respostas locais)
- [x] Sugestões rápidas funcionam

### ✅ Export/Import
- [x] Exporta JSON válido
- [x] Arquivo contém todos os registros atuais
- [x] Import restaura dados corretamente
- [x] Não duplica registros (verifica UUID)

### ✅ UX Mobile
- [x] Botões grandes e fáceis de tocar
- [x] Textos legíveis sem zoom
- [x] Transições suaves
- [x] Sem scroll horizontal
- [x] Performance fluida (60fps)

---

## 🔄 Próximos Passos (Post-MVP)

### Nice-to-Have
1. **Integração PDV**
   - Webhooks para sincronização
   - API REST para comunicação
   - Merge inteligente de dados

2. **Autenticação**
   - Login/Registro
   - Multi-device sync
   - Cloud backup automático

3. **WhatsApp Automático**
   - Envio de mensagens programadas
   - Templates personalizados
   - Relatórios diários

4. **Gráficos Avançados**
   - Histórico de 6 meses
   - Comparativo de períodos
   - Tendências e insights

5. **Gamificação**
   - Conquistas e badges
   - Ranking entre vendedores
   - Desafios semanais

---

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React + TypeScript
- **Storage:** IndexedDB (via API nativa)
- **Build:** Vite
- **Styling:** TailwindCSS
- **Icons:** Lucide React
- **UUID:** uuid v4
- **PWA:** Service Worker (opcional)

---

## 📞 Suporte & Troubleshooting

### Problema: Dados não aparecem após reload
**Solução:** Verificar se `storage.init()` foi chamado antes de acessar dados

### Problema: Export não funciona
**Solução:** Verificar se navegador suporta Blob e URL.createObjectURL

### Problema: Performance lenta
**Solução:**
- Limitar queries (usar índices)
- Paginar lista de vendas
- Cache em memória para dados frequentes

---

## 📄 Licença

Propriedade de Diretrix. Todos os direitos reservados.

---

**Versão:** 1.0.0
**Última atualização:** 2025-01-10
**Autor:** Equipe Diretrix
