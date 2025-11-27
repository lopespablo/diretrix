import { useState, useEffect } from 'react';
import { ArrowLeft, Target, TrendingUp, Calendar, DollarSign, Zap, AlertCircle, CheckCircle } from 'lucide-react';
import { storage, SaleRecord, MetaCycle } from '../lib/storage';
import { formatCurrencyFull, formatPercentage } from '../lib/formatters';

interface ProjectionNewProps {
  onNavigate: (page: string) => void;
  vendedorId: string;
}

export default function ProjectionNew({ onNavigate, vendedorId }: ProjectionNewProps) {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [currentCycle, setCurrentCycle] = useState<MetaCycle | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [vendedorId]);

  const loadData = async () => {
    try {
      await storage.init();
      const salesData = await storage.getAllSales(vendedorId);
      const cycle = await storage.getCurrentMetaCycle(vendedorId);

      setSales(salesData);
      setCurrentCycle(cycle);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateProjection = () => {
    if (!currentCycle) return null;

    const now = new Date();
    const inicio = new Date(currentCycle.data_inicio);
    const fim = new Date(currentCycle.data_fim);

    if (now < inicio || now > fim) return null;

    const salesInCycle = sales.filter(sale => {
      const saleDate = new Date(sale.timestamp);
      return saleDate >= inicio && saleDate <= fim;
    });

    const totalVendido = salesInCycle.reduce((sum, sale) => sum + sale.valor, 0);
    const diasPassados = Math.max(1, Math.ceil((now.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24)));
    const diasRestantes = Math.max(0, Math.ceil((fim.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const diasTotais = Math.ceil((fim.getTime() - inicio.getTime()) / (1000 * 60 * 60 * 24));

    const faltaBater = Math.max(0, currentCycle.meta_valor - totalVendido);
    const percentual = (totalVendido / currentCycle.meta_valor) * 100;
    const mediaAtual = totalVendido / diasPassados;
    const projecao = mediaAtual * diasTotais;

    const VDCota = diasRestantes > 0 ? faltaBater / diasRestantes : faltaBater;

    let ritmo: 'otimo' | 'bom' | 'atencao' | 'critico';
    if (percentual >= 100) ritmo = 'otimo';
    else if (percentual >= 75) ritmo = 'bom';
    else if (percentual >= 50) ritmo = 'atencao';
    else ritmo = 'critico';

    const vendidoPorDia = salesInCycle.reduce((acc, sale) => {
      const dia = new Date(sale.timestamp).toLocaleDateString('pt-BR');
      acc[dia] = (acc[dia] || 0) + sale.valor;
      return acc;
    }, {} as Record<string, number>);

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
      VDCota,
      ritmo,
      vendidoPorDia,
    };
  };

  const projection = calculateProjection();

  const getRitmoConfig = (ritmo: string) => {
    switch (ritmo) {
      case 'otimo':
        return {
          text: 'Ritmo: Excelente! 🎉',
          subtext: 'Você está superando a meta!',
          color: 'from-green-500 to-emerald-600',
          bg: 'bg-green-500/20',
          border: 'border-green-500',
          icon: CheckCircle,
        };
      case 'bom':
        return {
          text: 'Ritmo: Bom! 🚀',
          subtext: 'Continue nesse ritmo para bater a meta!',
          color: 'from-cyan-500 to-blue-600',
          bg: 'bg-cyan-500/20',
          border: 'border-cyan-500',
          icon: Target,
        };
      case 'atencao':
        return {
          text: 'Ritmo: Atenção! ⚡',
          subtext: 'Acelere o ritmo para alcançar a meta!',
          color: 'from-yellow-500 to-orange-600',
          bg: 'bg-yellow-500/20',
          border: 'border-yellow-500',
          icon: Zap,
        };
      default:
        return {
          text: 'Ritmo: Crítico! 🔥',
          subtext: 'Foco máximo! Cada venda conta!',
          color: 'from-red-500 to-pink-600',
          bg: 'bg-red-500/20',
          border: 'border-red-500',
          icon: AlertCircle,
        };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Carregando projeção...</p>
        </div>
      </div>
    );
  }

  if (!currentCycle) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-3 mb-6">
            <button
              onClick={() => onNavigate('seller-home')}
              className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Projeção</h1>
          </div>

          <div className="bg-yellow-500/10 border-2 border-yellow-500/50 rounded-2xl p-8 text-center">
            <AlertCircle className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-yellow-300 mb-3">Configure sua Meta</h2>
            <p className="text-gray-300 mb-6">
              Você precisa configurar um ciclo de meta para ver sua projeção de vendas.
            </p>
            <button
              onClick={() => onNavigate('meta-config')}
              className="px-6 py-3 bg-yellow-500 text-gray-900 font-bold rounded-xl hover:bg-yellow-400 transition-colors"
            >
              Configurar Meta Agora
            </button>
          </div>
        </div>
      </div>
    );
  }

  const ritmoConfig = getRitmoConfig(projection.ritmo);
  const RitmoIcon = ritmoConfig.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-3 sm:px-4 pb-32 overflow-x-hidden">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-3 mb-6">
          <button
            onClick={() => onNavigate('seller-home')}
            className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-white" />
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Projeção de Vendas</h1>
            <p className="text-sm text-gray-400">Análise completa do seu desempenho</p>
          </div>
        </div>

        <div className={`mb-6 bg-gradient-to-r ${ritmoConfig.color} rounded-2xl p-6 shadow-xl animate-fade-in`}>
          <div className="flex items-center space-x-3 mb-3">
            <RitmoIcon className="w-10 h-10 text-white" />
            <div>
              <h2 className="text-xl font-bold text-white">{ritmoConfig.text}</h2>
              <p className="text-white/90 text-sm">{ritmoConfig.subtext}</p>
            </div>
          </div>

          <div className="relative h-8 bg-black/20 rounded-full overflow-hidden mb-4">
            <div
              className="absolute top-0 left-0 h-full bg-white/90 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${Math.min(projection.percentual, 100)}%` }}
            ></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white text-sm font-bold drop-shadow-lg">
                {formatPercentage(projection.percentual)}% da meta atingida
              </span>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-2 border-cyan-500/50 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-cyan-300 text-sm mb-1">Meta Total</p>
                <p className="text-white font-bold text-responsive-3xl break-words">{formatCurrencyFull(projection.meta)}</p>
              </div>
              <Target className="w-12 h-12 text-cyan-400" />
            </div>
            <p className="text-gray-400 text-xs">Objetivo do ciclo</p>
          </div>

          <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 border-2 border-green-500/50 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-green-300 text-sm mb-1">Valor Vendido</p>
                <p className="text-white font-bold text-responsive-3xl break-words">{formatCurrencyFull(projection.vendido)}</p>
              </div>
              <DollarSign className="w-12 h-12 text-green-400" />
            </div>
            <p className="text-gray-400 text-xs">Acumulado no período</p>
          </div>

          <div className="bg-gradient-to-br from-orange-500/20 to-red-600/20 border-2 border-orange-500/50 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-orange-300 text-sm mb-1">Falta para Meta</p>
                <p className="text-white font-bold text-responsive-3xl break-words">{formatCurrencyFull(projection.faltaBater)}</p>
              </div>
              <AlertCircle className="w-12 h-12 text-orange-400" />
            </div>
            <p className="text-gray-400 text-xs">Ainda falta vender</p>
          </div>

          <div className="bg-gradient-to-br from-purple-500/20 to-pink-600/20 border-2 border-purple-500/50 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-purple-300 text-sm mb-1">Dias Restantes</p>
                <p className="text-white font-bold text-3xl">{projection.diasRestantes}</p>
              </div>
              <Calendar className="w-12 h-12 text-purple-400" />
            </div>
            <p className="text-gray-400 text-xs">Para fechar o ciclo</p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-cyan-500/30 rounded-2xl p-6 backdrop-blur-sm mb-6">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <span>Análise Detalhada</span>
          </h3>

          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-black/30 rounded-xl p-4">
                <p className="text-gray-400 text-sm mb-2">Projeção de Fechamento</p>
                <p className={`text-2xl font-bold ${projection.projecao >= projection.meta ? 'text-green-400' : 'text-yellow-400'}`}>
                  {formatCurrencyFull(projection.projecao)}
                </p>
                <p className="text-gray-500 text-xs mt-1">Média atual × Dias totais</p>
              </div>

              <div className="bg-black/30 rounded-xl p-4">
                <p className="text-gray-400 text-sm mb-2">VD Cota (Por Dia)</p>
                <p className="text-responsive-2xl font-bold text-orange-400 break-words">{formatCurrencyFull(projection.VDCota)}</p>
                <p className="text-gray-500 text-xs mt-1">Necessário por dia restante</p>
              </div>

              <div className="bg-black/30 rounded-xl p-4">
                <p className="text-gray-400 text-sm mb-2">Média Diária Atual</p>
                <p className="text-responsive-2xl font-bold text-cyan-400 break-words">{formatCurrencyFull(projection.mediaAtual)}</p>
                <p className="text-gray-500 text-xs mt-1">Vendido ÷ Dias trabalhados</p>
              </div>

              <div className="bg-black/30 rounded-xl p-4">
                <p className="text-gray-400 text-sm mb-2">Dias Trabalhados</p>
                <p className="text-2xl font-bold text-purple-400">{projection.diasPassados}</p>
                <p className="text-gray-500 text-xs mt-1">De {projection.diasTotais} dias totais</p>
              </div>
            </div>

            <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
              <p className="text-blue-300 font-semibold mb-2">💡 Dica Estratégica</p>
              <p className="text-gray-300 text-sm">
                {projection.projecao >= projection.meta
                  ? `Você está no caminho certo! Mantendo esse ritmo, você vai superar a meta em ${formatCurrencyFull(projection.projecao - projection.meta)}!`
                  : projection.diasRestantes > 0
                  ? `Para bater a meta, você precisa vender ${formatCurrencyFull(projection.VDCota)} por dia nos próximos ${projection.diasRestantes} dias.`
                  : 'O ciclo está encerrando. Faça um último esforço para maximizar seus resultados!'}
              </p>
            </div>
          </div>
        </div>
      </div>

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
