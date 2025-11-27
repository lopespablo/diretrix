import { useState, useEffect } from 'react';
import { TrendingUp, Target, Calendar, Zap, CheckCircle, AlertCircle, Plus, Download, DollarSign, Package, Users, Activity, Filter, X } from 'lucide-react';
import { storage, SaleRecord, MetaCycle, Pedido, DateRange } from '../lib/storage';
import { formatCurrencyFull, formatNumber, formatPercentage } from '../lib/formatters';
import FilterPanel from '../components/FilterPanel';

interface SellerDashboardCompleteProps {
  onNavigate: (page: string) => void;
  vendedorId: string;
  onSaleRegistered?: (saleId: string, saleValue: number, vendedorId: string) => Promise<void>;
}

export default function SellerDashboardComplete({ onNavigate, vendedorId }: SellerDashboardCompleteProps) {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [currentCycle, setCurrentCycle] = useState<MetaCycle | null>(null);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterRange, setFilterRange] = useState<DateRange | null>(null);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [filteredSales, setFilteredSales] = useState<SaleRecord[]>([]);

  useEffect(() => {
    loadData();
  }, [vendedorId]);

  const loadData = async () => {
    try {
      await storage.init();
      const salesData = await storage.getAllSales(vendedorId);
      const cycle = await storage.getCurrentMetaCycle(vendedorId);
      const pedidosData = await storage.getAllPedidos(vendedorId);

      setSales(salesData);
      setCurrentCycle(cycle);
      setPedidos(pedidosData);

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
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateIndicators = () => {
    if (!currentCycle) return null;

    const now = new Date();
    const inicio = new Date(currentCycle.data_inicio);
    const fim = new Date(currentCycle.data_fim);

    if (now < inicio || now > fim) return null;

    const salesToUse = filterRange ? filteredSales : sales;
    const salesInCycle = salesToUse.filter(sale => {
      const saleDate = new Date(sale.timestamp);
      return saleDate >= inicio && saleDate <= fim;
    });

    const totalVendido = salesInCycle.reduce((sum, sale) => sum + sale.valor, 0);
    const totalPecas = salesInCycle.reduce((sum, sale) => sum + sale.pecas, 0);
    const totalAtdComVenda = salesInCycle.reduce((sum, sale) => sum + sale.atd_com_venda, 0);
    const totalDerrotas = salesInCycle.reduce((sum, sale) => sum + sale.derrotas, 0);
    const totalAtendimentos = totalAtdComVenda + totalDerrotas;

    const diasPassados = Math.max(1, Math.ceil((now.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)));
    const diasRestantes = Math.max(0, Math.ceil((fim.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const diasTotais = Math.ceil((fim.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));

    const faltaBater = Math.max(0, currentCycle.meta_valor - totalVendido);
    const percentual = (totalVendido / currentCycle.meta_valor) * 100;
    const mediaAtual = totalVendido / diasPassados;
    const projecao = mediaAtual * diasTotais;

    const PA = totalAtdComVenda > 0
      ? totalPecas / totalAtdComVenda
      : 0;

    const VA = totalAtdComVenda > 0
      ? totalVendido / totalAtdComVenda
      : 0;

    const taxaConversao = totalAtendimentos > 0
      ? (totalAtdComVenda / totalAtendimentos) * 100
      : 0;

    const VDCota = diasRestantes > 0
      ? faltaBater / diasRestantes
      : faltaBater;

    let ritmo: 'otimo' | 'bom' | 'acelerar' | 'critico';
    if (percentual >= 100) ritmo = 'otimo';
    else if (percentual >= 75) ritmo = 'bom';
    else if (percentual >= 50) ritmo = 'acelerar';
    else ritmo = 'critico';

    return {
      meta: currentCycle.meta_valor,
      vendido: totalVendido,
      faltaBater,
      percentual,
      diasRestantes,
      diasTotais,
      diasPassados,
      projecao,
      mediaAtual,
      PA,
      VA,
      taxaConversao,
      VDCota,
      ritmo,
      vitorias: totalAtdComVenda,
      derrotas: totalDerrotas,
      totalPecas,
      pedidosPendentes: pedidos.filter(p => p.status === 'pendente').length,
    };
  };

  const indicators = calculateIndicators();

  const getRitmoConfig = (ritmo: string) => {
    switch (ritmo) {
      case 'otimo':
        return {
          text: 'Ritmo: Excelente!',
          color: 'from-green-500 to-emerald-600',
          icon: CheckCircle,
          bg: 'bg-green-500/20',
          border: 'border-green-500',
        };
      case 'bom':
        return {
          text: 'Ritmo: Bom!',
          color: 'from-cyan-500 to-blue-600',
          icon: Target,
          bg: 'bg-cyan-500/20',
          border: 'border-cyan-500',
        };
      case 'acelerar':
        return {
          text: 'Ritmo: Acelerar!',
          color: 'from-yellow-500 to-orange-600',
          icon: Zap,
          bg: 'bg-yellow-500/20',
          border: 'border-yellow-500',
        };
      default:
        return {
          text: 'Ritmo: Atenção!',
          color: 'from-red-500 to-pink-600',
          icon: AlertCircle,
          bg: 'bg-red-500/20',
          border: 'border-red-500',
        };
    }
  };

  const handleExport = async () => {
    try {
      const jsonData = await storage.exportData(vendedorId);
      const blob = new Blob([jsonData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `diretrix-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      alert('✅ Backup exportado com sucesso!');
    } catch (error) {
      console.error('Erro ao exportar:', error);
      alert('❌ Erro ao exportar backup.');
    }
  };

  const handleExportFiltered = async (format: 'csv' | 'json') => {
    if (!filterRange) return;

    const data = {
      period: {
        start: filterRange.start,
        end: filterRange.end,
        days: Math.ceil((new Date(filterRange.end).getTime() - new Date(filterRange.start).getTime()) / (1000 * 60 * 60 * 24)) + 1,
      },
      sales: filteredSales,
      summary: indicators || {},
    };

    if (format === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `diretrix-periodo-${new Date(filterRange.start).toISOString().split('T')[0]}-${new Date(filterRange.end).toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const csvLines = ['Data,Valor,Peças,ATD C/VD,Derrotas,Boletas,Observação'];
      filteredSales.forEach(sale => {
        csvLines.push(
          `${new Date(sale.timestamp).toLocaleDateString('pt-BR')},${sale.valor},${sale.pecas},${sale.atd_com_venda},${sale.derrotas},${sale.boletas},"${sale.observacao}"`
        );
      });
      const csvContent = csvLines.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `diretrix-periodo-${new Date(filterRange.start).toISOString().split('T')[0]}-${new Date(filterRange.end).toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }

    alert(`✅ Período exportado como ${format.toUpperCase()}!`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  const ritmoConfig = indicators ? getRitmoConfig(indicators.ritmo) : null;
  const RitmoIcon = ritmoConfig?.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-3 sm:px-4 pb-32 overflow-x-hidden">
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex-1 min-w-0">
            <h1 className="text-responsive-3xl font-bold text-white mb-1 truncate">Dashboard</h1>
            <p className="text-responsive-sm text-gray-400">Acompanhe seu desempenho em tempo real</p>
          </div>
          <div className="flex gap-2 flex-shrink-0 self-start sm:self-auto">
            <button
              onClick={() => setFilterPanelOpen(true)}
              className="p-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors"
              title="Filtrar Período"
            >
              <Filter className="w-5 h-5 text-cyan-400" />
            </button>
            <button
              onClick={handleExport}
              className="p-3 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors"
              title="Exportar Backup"
            >
              <Download className="w-5 h-5 text-cyan-400" />
            </button>
          </div>
        </div>

        {filterRange && (
          <div className="mb-6 bg-cyan-500/10 border-2 border-cyan-500/50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                <div>
                  <p className="text-cyan-300 font-semibold text-sm">
                    Filtro ativo: {new Date(filterRange.start).toLocaleDateString('pt-BR')} → {new Date(filterRange.end).toLocaleDateString('pt-BR')}
                  </p>
                  <p className="text-gray-400 text-xs">
                    Mostrando: {Math.ceil((new Date(filterRange.end).getTime() - new Date(filterRange.start).getTime()) / (1000 * 60 * 60 * 24)) + 1} dias
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setFilterRange(null);
                  loadData();
                }}
                className="p-2 hover:bg-cyan-500/20 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5 text-cyan-400" />
              </button>
            </div>
            <p className="text-gray-300 text-xs mt-2">
              ⚠️ Os valores exibidos são relativos ao período filtrado
            </p>
          </div>
        )}

        {!currentCycle && (
          <div className="mb-6 bg-yellow-500/10 border-2 border-yellow-500/50 rounded-2xl p-4 sm:p-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-responsive-base text-yellow-300 font-semibold mb-2">Configure sua Meta</p>
                <p className="text-responsive-sm text-gray-300 mb-3">
                  Configure um ciclo de meta para ver seus indicadores de performance!
                </p>
                <button
                  onClick={() => onNavigate('meta-config')}
                  className="w-full sm:w-auto px-6 py-3 bg-yellow-500 text-gray-900 font-bold rounded-lg hover:bg-yellow-400 transition-colors text-responsive-sm"
                >
                  Configurar Agora
                </button>
              </div>
            </div>
          </div>
        )}

        {indicators && ritmoConfig && RitmoIcon && (
          <>
            <div className={`mb-6 bg-gradient-to-r ${ritmoConfig.color} rounded-2xl p-4 sm:p-6 shadow-xl animate-fade-in`}>
              <div className="flex items-center gap-2 sm:gap-3 mb-4">
                <RitmoIcon className="w-6 h-6 sm:w-8 sm:h-8 text-white flex-shrink-0" />
                <h2 className="text-responsive-xl font-bold text-white">{ritmoConfig.text}</h2>
              </div>

              <div className="relative h-7 sm:h-8 bg-black/20 rounded-full overflow-hidden mb-4">
                <div
                  className="absolute top-0 left-0 h-full bg-white/90 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(indicators.percentual, 100)}%` }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center px-2">
                  <span className="text-white text-responsive-sm font-bold drop-shadow-lg text-center">
                    {indicators.percentual.toFixed(1)}% da meta
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                <div className="bg-black/20 rounded-lg p-2 sm:p-3 text-center">
                  <p className="text-white/80 text-responsive-xs mb-1">Meta</p>
                  <p className="text-white font-bold text-responsive-sm break-words">{formatCurrencyFull(indicators.meta)}</p>
                </div>
                <div className="bg-black/20 rounded-lg p-2 sm:p-3 text-center">
                  <p className="text-white/80 text-responsive-xs mb-1">Vendido</p>
                  <p className="text-white font-bold text-responsive-sm break-words">{formatCurrencyFull(indicators.vendido)}</p>
                </div>
                <div className="bg-black/20 rounded-lg p-2 sm:p-3 text-center">
                  <p className="text-white/80 text-responsive-xs mb-1">Falta</p>
                  <p className="text-white font-bold text-responsive-sm break-words">{formatCurrencyFull(indicators.faltaBater)}</p>
                </div>
                <div className="bg-black/20 rounded-lg p-2 sm:p-3 text-center">
                  <p className="text-white/80 text-responsive-xs mb-1">Dias Restantes</p>
                  <p className="text-white font-bold text-responsive-lg">{indicators.diasRestantes}</p>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-6">
              <div className="bg-gradient-to-br from-purple-500/20 to-pink-600/20 border-2 border-purple-500/50 rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-purple-300 text-responsive-sm mb-1">PA (Peças/Atendimento)</p>
                    <p className="text-white font-bold text-responsive-2xl break-words">{formatNumber(indicators.PA)}</p>
                  </div>
                  <Package className="w-8 h-8 sm:w-10 sm:h-10 text-purple-400 flex-shrink-0" />
                </div>
                <p className="text-gray-400 text-responsive-xs">Média de peças por venda</p>
              </div>

              <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-2 border-cyan-500/50 rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-cyan-300 text-responsive-sm mb-1">VA (Valor/Atendimento)</p>
                    <p className="text-white font-bold text-responsive-2xl break-words">{formatCurrencyFull(indicators.VA)}</p>
                  </div>
                  <DollarSign className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-400 flex-shrink-0" />
                </div>
                <p className="text-gray-400 text-responsive-xs">Ticket médio por venda</p>
              </div>

              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 border-2 border-green-500/50 rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-green-300 text-responsive-sm mb-1">Taxa de Conversão</p>
                    <p className="text-white font-bold text-responsive-2xl">{formatPercentage(indicators.taxaConversao)}%</p>
                  </div>
                  <Activity className="w-8 h-8 sm:w-10 sm:h-10 text-green-400 flex-shrink-0" />
                </div>
                <p className="text-gray-400 text-responsive-xs break-words">{indicators.vitorias} de {indicators.vitorias + indicators.derrotas} atendimentos</p>
              </div>

              <div className="bg-gradient-to-br from-orange-500/20 to-red-600/20 border-2 border-orange-500/50 rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-orange-300 text-responsive-sm mb-1">VD Cota (por dia)</p>
                    <p className="text-white font-bold text-responsive-2xl break-words">{formatCurrencyFull(indicators.VDCota)}</p>
                  </div>
                  <Target className="w-8 h-8 sm:w-10 sm:h-10 text-orange-400 flex-shrink-0" />
                </div>
                <p className="text-gray-400 text-responsive-xs">Necessário por dia restante</p>
              </div>

              <div className="bg-gradient-to-br from-blue-500/20 to-indigo-600/20 border-2 border-blue-500/50 rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-blue-300 text-responsive-sm mb-1">Projeção</p>
                    <p className={`font-bold text-responsive-2xl break-words ${indicators.projecao >= indicators.meta ? 'text-green-400' : 'text-yellow-400'}`}>
                      {formatCurrencyFull(indicators.projecao)}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 sm:w-10 sm:h-10 text-blue-400 flex-shrink-0" />
                </div>
                <p className="text-gray-400 text-responsive-xs">Estimativa de fechamento</p>
              </div>

              <div className="bg-gradient-to-br from-yellow-500/20 to-amber-600/20 border-2 border-yellow-500/50 rounded-xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-yellow-300 text-responsive-sm mb-1">Pedidos Pendentes</p>
                    <p className="text-white font-bold text-responsive-2xl">{indicators.pedidosPendentes}</p>
                  </div>
                  <Users className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-400 flex-shrink-0" />
                </div>
                <p className="text-gray-400 text-responsive-xs">Aguardando confirmação</p>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-cyan-500/30 rounded-2xl p-4 sm:p-6 backdrop-blur-sm mb-6">
              <h3 className="text-responsive-lg font-bold text-white mb-4">📊 Análise do Ciclo</h3>
              <div className="space-y-2 sm:space-y-3">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1">
                  <span className="text-responsive-sm text-gray-400">Período:</span>
                  <span className="text-responsive-sm text-white font-semibold break-words text-right">
                    {currentCycle && new Date(currentCycle.data_inicio).toLocaleDateString('pt-BR')} até{' '}
                    {currentCycle && new Date(currentCycle.data_fim).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-responsive-sm text-gray-400">Dias no Ciclo:</span>
                  <span className="text-responsive-sm text-white font-semibold">{indicators.diasTotais} dias</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-responsive-sm text-gray-400">Dias Trabalhados:</span>
                  <span className="text-responsive-sm text-white font-semibold">{indicators.diasPassados} dias</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-responsive-sm text-gray-400">Média Diária Atual:</span>
                  <span className="text-responsive-sm text-cyan-400 font-semibold break-words">{formatCurrencyFull(indicators.mediaAtual)}/dia</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-responsive-sm text-gray-400">Total de Vitórias:</span>
                  <span className="text-responsive-sm text-green-400 font-semibold">{indicators.vitorias}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-responsive-sm text-gray-400">Total de Derrotas:</span>
                  <span className="text-responsive-sm text-red-400 font-semibold">{indicators.derrotas}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-responsive-sm text-gray-400">Total de Peças:</span>
                  <span className="text-responsive-sm text-purple-400 font-semibold">{formatNumber(indicators.totalPecas)}</span>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            onClick={() => onNavigate('register-sale')}
            className="p-5 sm:p-6 bg-gradient-to-br from-green-500/20 to-emerald-600/20 border-2 border-green-500/50 rounded-2xl hover:scale-105 transition-all active:scale-95 touch-manipulation"
          >
            <Plus className="w-10 h-10 sm:w-12 sm:h-12 text-green-400 mx-auto mb-2 sm:mb-3" />
            <p className="text-white font-bold text-responsive-lg">Adicionar Venda</p>
            <p className="text-green-300 text-responsive-sm">Registrar nova venda do dia</p>
          </button>

          <button
            onClick={() => onNavigate('sales-list')}
            className="p-5 sm:p-6 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-2 border-cyan-500/50 rounded-2xl hover:scale-105 transition-all active:scale-95 touch-manipulation"
          >
            <TrendingUp className="w-10 h-10 sm:w-12 sm:h-12 text-cyan-400 mx-auto mb-2 sm:mb-3" />
            <p className="text-white font-bold text-responsive-lg">Ver Vendas</p>
            <p className="text-cyan-300 text-responsive-sm">Histórico completo</p>
          </button>
        </div>
      </div>

      <FilterPanel
        isOpen={filterPanelOpen}
        onClose={() => setFilterPanelOpen(false)}
        onApplyFilter={async (range) => {
          setFilterRange(range);
          await loadData();
          setFilterPanelOpen(false);
        }}
        onExport={handleExportFiltered}
        currentFilter={filterRange}
      />

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.5s ease-out; }
      `}</style>
    </div>
  );
}
