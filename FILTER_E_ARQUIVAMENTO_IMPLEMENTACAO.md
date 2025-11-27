# Implementação: Sistema de Filtros e Arquivamento de Ciclos

**Data:** 26/11/2025
**Status:** ✅ Base implementada - Integração pendente

---

## ✅ IMPLEMENTADO

### 1. Schemas e Estrutura de Dados

**Arquivo:** `src/lib/storage.ts`

**Novas Interfaces:**
```typescript
interface CycleArchive {
  id: string;
  cycle_id: string;
  vendedor_id: string;
  snapshot: {
    meta: number;
    accumulated: number;
    pieces_total: number;
    pa_final: number;
    va_final: number;
    conv_rate: number;
    commission_total: number;
    total_sales: number;
    total_orders: number;
    vitorias: number;
    derrotas: number;
    total_atendimentos: number;
  };
  period_start: string;
  period_end: string;
  created_at: string;
}

interface DateRange {
  start: string;
  end: string;
}
```

**Alterações em Interfaces Existentes:**
- `SaleRecord`: adicionado campo `cycle_id?: string`
- `MetaCycle`: adicionado campo `status: 'active' | 'archived'`

**IndexedDB:**
- Versão atualizada para 6
- Novo store: `cycle_archives` com índices (cycle_id, vendedor_id, created_at)
- Novo índice em `sales`: `cycle_id`
- Novo índice em `meta_cycles`: `status`

**Novos Métodos de Storage:**

1. `addCycleArchive(archive)` - Adiciona arquivo de ciclo
2. `getCycleArchives(vendedor_id)` - Lista todos os arquivos (ordenado por data desc)
3. `getCycleArchive(cycleId)` - Busca arquivo específico
4. `getSalesByDateRange(vendedor_id, start, end)` - Filtra vendas por período
5. `archiveCycleAndCreateNew(oldCycle, snapshot, newStart, newEnd, newMeta)` - Arquiva ciclo e cria novo

### 2. Componente FilterPanel

**Arquivo:** `src/components/FilterPanel.tsx`

**Funcionalidades:**
- ✅ Painel lateral (slide-over) com overlay
- ✅ 6 presets rápidos: Hoje, Ontem, Últimos 7 dias, Últimos 30 dias, Mês atual, Mês anterior
- ✅ Seleção custom com date pickers (início/fim)
- ✅ Checkbox "Incluir dia final completo" (default true)
- ✅ Validações: data fim > data início, data fim <= hoje
- ✅ Botões: Aplicar, Limpar filtro
- ✅ Seção de export (CSV/JSON) quando filtro ativo
- ✅ Indicador visual de filtro ativo

**Props:**
```typescript
interface FilterPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilter: (range: DateRange | null) => void;
  onExport: (format: 'csv' | 'json') => void;
  currentFilter: DateRange | null;
}
```

---

## ⚠️ PENDENTE DE INTEGRAÇÃO

### 3. Integração no SellerDashboardComplete

**Arquivo:** `src/pages/SellerDashboardComplete.tsx`

**O que precisa ser feito:**

```typescript
// 1. Adicionar estados
const [filterRange, setFilterRange] = useState<DateRange | null>(null);
const [filterPanelOpen, setFilterPanelOpen] = useState(false);
const [filteredSales, setFilteredSales] = useState<SaleRecord[]>([]);

// 2. Adicionar botão Filter no header (topo direito)
<button
  onClick={() => setFilterPanelOpen(true)}
  className="p-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors"
  title="Filtrar Período"
>
  <Filter size={20} className="text-cyan-400" />
</button>

// 3. Aplicar filtro ao carregar dados
const loadData = async () => {
  // ...código existente...

  if (filterRange) {
    const filtered = await storage.getSalesByDateRange(
      vendedorId,
      filterRange.start,
      filterRange.end
    );
    setFilteredSales(filtered);
  } else {
    setFilteredSales(salesData);
  }
};

// 4. Usar filteredSales para calcular indicadores
const calculateIndicators = () => {
  // Trocar "sales" por "filteredSales" em todas as linhas
  const salesInCycle = filteredSales.filter(sale => {
    // ...
  });

  // Se filtro ativo, ajustar lógica de VD Cota
  if (filterRange) {
    // VD Cota = (meta_proporcional - acumulado_filtrado) / dias_restantes_filtro
  }
};

// 5. Exibir barra de status quando filtro ativo
{filterRange && (
  <div className="mb-4 bg-cyan-500/10 border-2 border-cyan-500/50 rounded-xl p-4">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <AlertCircle className="w-5 h-5 text-cyan-400" />
        <div>
          <p className="text-cyan-300 font-semibold">
            Filtro ativo: {formatDate(filterRange.start)} → {formatDate(filterRange.end)}
          </p>
          <p className="text-gray-400 text-sm">
            Mostrando: {calculateDays(filterRange.start, filterRange.end)} dias
          </p>
        </div>
      </div>
      <button
        onClick={() => setFilterRange(null)}
        className="p-2 hover:bg-cyan-500/20 rounded-lg transition-colors"
      >
        <X className="w-5 h-5 text-cyan-400" />
      </button>
    </div>
    <p className="text-gray-300 text-xs mt-2">
      ⚠️ Os valores da meta são relativos ao período filtrado
    </p>
  </div>
)}

// 6. Adicionar FilterPanel no render
<FilterPanel
  isOpen={filterPanelOpen}
  onClose={() => setFilterPanelOpen(false)}
  onApplyFilter={(range) => {
    setFilterRange(range);
    loadData();
  }}
  onExport={handleExportFiltered}
  currentFilter={filterRange}
/>

// 7. Implementar handleExportFiltered
const handleExportFiltered = async (format: 'csv' | 'json') => {
  if (!filterRange) return;

  const data = {
    period: {
      start: filterRange.start,
      end: filterRange.end,
    },
    sales: filteredSales,
    summary: indicators, // KPIs do período
  };

  if (format === 'json') {
    // Download JSON
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diretrix-periodo-${formatDateFile(filterRange.start)}-${formatDateFile(filterRange.end)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  } else {
    // Download CSV (similar ao existente)
  }
};
```

### 4. Rotina de Arquivamento Automático

**Arquivo:** `src/lib/cycleManager.ts` (novo)

```typescript
export async function checkAndArchiveCycle(vendedor_id: string): Promise<boolean> {
  const currentCycle = await storage.getCurrentMetaCycle(vendedor_id);

  if (!currentCycle) return false;

  const now = new Date();
  const cycleEnd = new Date(currentCycle.data_fim);

  // Se passou da meia-noite do dia final
  if (now > cycleEnd) {
    console.log('🗄️ Ciclo expirado, arquivando...', currentCycle.id);

    // Calcular snapshot final
    const allSales = await storage.getAllSales(vendedor_id);
    const cycleStart = new Date(currentCycle.data_inicio);

    const salesInCycle = allSales.filter(s => {
      const d = new Date(s.timestamp);
      return d >= cycleStart && d <= cycleEnd;
    });

    const totalVendido = salesInCycle.reduce((sum, s) => sum + s.valor, 0);
    const totalPecas = salesInCycle.reduce((sum, s) => sum + s.pecas, 0);
    const vitorias = salesInCycle.reduce((sum, s) => sum + s.atd_com_venda, 0);
    const derrotas = salesInCycle.reduce((sum, s) => sum + s.derrotas, 0);
    const totalAtd = vitorias + derrotas;

    const pa = vitorias > 0 ? totalPecas / vitorias : 0;
    const va = vitorias > 0 ? totalVendido / vitorias : 0;
    const conv = totalAtd > 0 ? (vitorias / totalAtd) * 100 : 0;

    const commissionTotal = await storage.getTotalCommissionByCycle(vendedor_id, currentCycle.id);
    const pedidos = await storage.getAllPedidos(vendedor_id);

    const snapshot = {
      meta: currentCycle.meta_valor,
      accumulated: totalVendido,
      pieces_total: totalPecas,
      pa_final: pa,
      va_final: va,
      conv_rate: conv,
      commission_total: commissionTotal,
      total_sales: salesInCycle.length,
      total_orders: pedidos.length,
      vitorias,
      derrotas,
      total_atendimentos: totalAtd,
    };

    // Calcular próximo ciclo (26 do mês seguinte → 25 do próximo)
    const nextStart = new Date(cycleEnd);
    nextStart.setDate(26);
    if (nextStart <= cycleEnd) {
      nextStart.setMonth(nextStart.getMonth() + 1);
    }

    const nextEnd = new Date(nextStart);
    nextEnd.setMonth(nextEnd.getMonth() + 1);
    nextEnd.setDate(25);

    // Arquivar e criar novo
    await storage.archiveCycleAndCreateNew(
      currentCycle,
      snapshot,
      nextStart.toISOString(),
      nextEnd.toISOString(),
      currentCycle.meta_valor // Manter mesma meta (pode ser ajustado)
    );

    console.log('✅ Ciclo arquivado e novo ciclo criado');
    return true;
  }

  return false;
}

// Chamar esta função no load do app e periodicamente
export function setupCycleArchiver(vendedor_id: string) {
  // Verificar imediatamente
  checkAndArchiveCycle(vendedor_id);

  // Verificar a cada hora
  setInterval(() => {
    checkAndArchiveCycle(vendedor_id);
  }, 60 * 60 * 1000);
}
```

**Integração:**

Em `src/AppMVP.tsx`:
```typescript
import { setupCycleArchiver } from './lib/cycleManager';

useEffect(() => {
  setupCycleArchiver(vendedorId);
}, [vendedorId]);
```

### 5. Tela de Histórico de Ciclos

**Arquivo:** `src/pages/CycleHistory.tsx` (novo)

```typescript
interface CycleHistoryProps {
  onNavigate: (page: string) => void;
  vendedorId: string;
}

export default function CycleHistory({ onNavigate, vendedorId }: CycleHistoryProps) {
  const [archives, setArchives] = useState<CycleArchive[]>([]);
  const [selectedArchive, setSelectedArchive] = useState<CycleArchive | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArchives();
  }, [vendedorId]);

  const loadArchives = async () => {
    const data = await storage.getCycleArchives(vendedorId);
    setArchives(data);
    setLoading(false);
  };

  const exportArchive = (archive: CycleArchive, format: 'csv' | 'json') => {
    // Lógica similar ao export normal
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32">
      {/* Header com botão voltar */}

      {/* Lista de ciclos arquivados */}
      <div className="grid gap-4">
        {archives.map(archive => (
          <div key={archive.id} className="bg-gray-800 border border-cyan-500/30 rounded-xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="text-xl font-bold text-white">
                  {formatMonthYear(archive.period_start)}
                </h3>
                <p className="text-sm text-gray-400">
                  {formatDate(archive.period_start)} → {formatDate(archive.period_end)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-cyan-400">
                  {formatPercentage((archive.snapshot.accumulated / archive.snapshot.meta) * 100)}%
                </p>
                <p className="text-xs text-gray-400">da meta</p>
              </div>
            </div>

            {/* Grid com KPIs do ciclo */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <KPICard label="Meta" value={formatCurrency(archive.snapshot.meta)} />
              <KPICard label="Vendido" value={formatCurrency(archive.snapshot.accumulated)} />
              <KPICard label="PA" value={archive.snapshot.pa_final.toFixed(2)} />
              <KPICard label="VA" value={formatCurrency(archive.snapshot.va_final)} />
            </div>

            {/* Botões de ação */}
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedArchive(archive)}
                className="flex-1 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg"
              >
                Ver Detalhes
              </button>
              <button
                onClick={() => exportArchive(archive, 'json')}
                className="py-2 px-4 bg-blue-600 text-white rounded-lg"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de detalhes (se selectedArchive) */}
      {selectedArchive && (
        <ArchiveDetailModal
          archive={selectedArchive}
          onClose={() => setSelectedArchive(null)}
        />
      )}
    </div>
  );
}
```

**Adicionar rota em AppMVP.tsx:**
```typescript
case 'cycle-history':
  return <CycleHistory onNavigate={handleNavigate} vendedorId={vendedorId} />;
```

**Adicionar no menu:**
```typescript
// Em AppMVP.tsx, no contextMenu:
<button
  onClick={() => {
    handleNavigate('cycle-history');
    setContextMenuOpen(false);
  }}
  className="w-full px-4 py-3 text-left text-white hover:bg-blue-500/20 transition-colors flex items-center gap-3"
>
  <Archive className="w-4 h-4 text-blue-400" />
  <div>
    <div className="font-semibold text-sm">Histórico de Ciclos</div>
    <div className="text-xs text-gray-400">Ver ciclos anteriores</div>
  </div>
</button>
```

---

## 🔧 AJUSTES NECESSÁRIOS EM CÓDIGO EXISTENTE

### getCurrentMetaCycle

Atualizar para retornar apenas ciclos com `status: 'active'`:

```typescript
async getCurrentMetaCycle(vendedor_id: string): Promise<MetaCycle | null> {
  const cycles = await this.getAllMetaCycles(vendedor_id);
  const now = new Date();

  return cycles.find(cycle => {
    const inicio = new Date(cycle.data_inicio);
    const fim = new Date(cycle.data_fim);
    return cycle.status === 'active' && now >= inicio && now <= fim;
  }) || null;
}
```

### addSale

Atribuir automaticamente `cycle_id` ao criar venda:

```typescript
async addSale(sale: Omit<SaleRecord, 'id' | 'created_at' | 'updated_at'>): Promise<SaleRecord> {
  // ... código existente ...

  // Atribuir cycle_id baseado na timestamp
  const currentCycle = await this.getCurrentMetaCycle(sale.vendedor_id);

  const newSale: SaleRecord = {
    ...sale,
    id: uuidv4(),
    cycle_id: currentCycle?.id,
    created_at: now,
    updated_at: now,
  };

  // ... resto do código ...
}
```

---

## 📊 CÁLCULO DE VD COTA COM FILTRO

Quando filtro ativo que não coincide com ciclo completo:

```typescript
// Opção 1: VD Cota proporcional ao filtro
const diasNoFiltro = calculateDays(filterRange.start, filterRange.end);
const diasRestantesNoFiltro = calculateDays(now, filterRange.end);
const metaProporcionalFiltro = (currentCycle.meta_valor / diasTotaisCiclo) * diasNoFiltro;
const VDCotaFiltro = (metaProporcionalFiltro - totalVendidoNoFiltro) / diasRestantesNoFiltro;

// Opção 2: VD Cota do ciclo completo (para referência)
const VDCotaCiclo = (currentCycle.meta_valor - totalVendidoCiclo) / diasRestantesCiclo;

// Exibir ambos com labels claros:
<div>
  <p>VD Cota (período filtrado): {formatCurrency(VDCotaFiltro)}</p>
  <p className="text-sm text-gray-400">VD Cota (ciclo completo): {formatCurrency(VDCotaCiclo)}</p>
</div>
```

---

## ✅ CHECKLIST DE INTEGRAÇÃO

### Pré-requisitos
- [x] Schemas e storage atualizados
- [x] FilterPanel component criado
- [ ] cycleManager.ts criado
- [ ] CycleHistory.tsx criado

### SellerDashboardComplete
- [ ] Adicionar estados (filterRange, filterPanelOpen)
- [ ] Adicionar botão Filter no header
- [ ] Integrar FilterPanel no render
- [ ] Aplicar filtro em loadData()
- [ ] Usar filteredSales em calculateIndicators()
- [ ] Exibir barra de status quando filtro ativo
- [ ] Implementar handleExportFiltered()
- [ ] Ajustar cálculo de VD Cota para filtro

### AppMVP
- [ ] Importar setupCycleArchiver
- [ ] Chamar no useEffect
- [ ] Adicionar rota cycle-history
- [ ] Adicionar link no menu ⋯

### Storage
- [ ] Atualizar getCurrentMetaCycle (filtrar por status)
- [ ] Atualizar addSale (atribuir cycle_id)

### CycleHistory
- [ ] Criar componente completo
- [ ] Implementar listagem de archives
- [ ] Criar modal de detalhes
- [ ] Implementar export por archive

---

## 🎯 CRITÉRIOS DE ACEITE

### Filtro
- [ ] Botão Filter aparece no topo do dashboard
- [ ] Painel lateral abre com presets e custom
- [ ] Ao aplicar filtro, TODOS os cards e gráficos mostram dados do período
- [ ] Barra de status indica filtro ativo
- [ ] Limpar filtro volta ao modo normal
- [ ] Export do período filtrado funciona (CSV/JSON)
- [ ] Filtro atravessando múltiplos ciclos funciona com aviso

### Arquivamento
- [ ] Ao atingir fim do ciclo (26→25), sistema arquiva automaticamente
- [ ] Snapshot contém todos os KPIs finais
- [ ] Novo ciclo é criado com dates corretas
- [ ] Histórico permite abrir e exportar ciclos anteriores
- [ ] Valores arquivados batem com cálculos finais

### Performance
- [ ] Filtro em DB com 5k vendas responde em <1.5s
- [ ] IndexedDB queries otimizadas com índices corretos
- [ ] Sem perda de dados durante arquivamento

---

## 📝 PRÓXIMOS PASSOS

1. ✅ Criar cycleManager.ts com rotina de arquivamento
2. ✅ Criar CycleHistory.tsx
3. ✅ Integrar FilterPanel em SellerDashboardComplete
4. ✅ Atualizar getCurrentMetaCycle e addSale
5. ✅ Adicionar setupCycleArchiver em AppMVP
6. ✅ Testar arquivamento manual
7. ✅ Testar filtros com diferentes ranges
8. ✅ Testar performance com dados volumosos
9. ✅ Validar export de período filtrado
10. ✅ Documentar para usuário final

---

**Status Final:** 🟡 Base implementada, integração pendente
**Tempo estimado para conclusão:** 4-6 horas de desenvolvimento
