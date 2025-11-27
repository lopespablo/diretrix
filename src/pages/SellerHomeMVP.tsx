import { useState, useEffect } from 'react';
import { TrendingUp, MessageCircle, Star, Plus, Download, AlertCircle, Target, Zap, CheckCircle, Settings } from 'lucide-react';
import { storage, SaleRecord, MetaCycle } from '../lib/storage';

interface SellerHomeMVPProps {
  onNavigate: (page: string) => void;
  vendedorId: string;
}

export default function SellerHomeMVP({ onNavigate, vendedorId }: SellerHomeMVPProps) {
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

    const cycleStartTime = inicio.getTime();
    const cycleEndTime = fim.getTime();
    const nowTime = now.getTime();

    if (nowTime < cycleStartTime || nowTime > cycleEndTime) {
      return null;
    }

    const salesInCycle = sales.filter(sale => {
      const saleDate = new Date(sale.timestamp);
      return saleDate >= inicio && saleDate <= fim && sale.resultado === 'vitoria';
    });

    const totalVendido = salesInCycle.reduce((sum, sale) => sum + sale.valor, 0);
    const diasPassados = Math.max(1, Math.ceil((nowTime - cycleStartTime) / (1000 * 60 * 60 * 24)));
    const diasRestantes = Math.ceil((cycleEndTime - nowTime) / (1000 * 60 * 60 * 24));
    const diasTotais = Math.ceil((cycleEndTime - cycleStartTime) / (1000 * 60 * 60 * 24));

    const mediaAtual = totalVendido / diasPassados;
    const projecao = mediaAtual * diasTotais;
    const percentual = (totalVendido / currentCycle.meta_valor) * 100;
    const faltaBater = currentCycle.meta_valor - totalVendido;

    let ritmo: 'otimo' | 'bom' | 'acelerar' | 'critico';
    if (percentual >= 100) ritmo = 'otimo';
    else if (percentual >= 75) ritmo = 'bom';
    else if (percentual >= 50) ritmo = 'acelerar';
    else ritmo = 'critico';

    return {
      totalVendido,
      meta: currentCycle.meta_valor,
      percentual,
      diasRestantes,
      projecao,
      faltaBater: Math.max(0, faltaBater),
      ritmo,
    };
  };

  const projection = calculateProjection();

  const getRitmoConfig = (ritmo: string) => {
    switch (ritmo) {
      case 'otimo':
        return {
          text: 'Ritmo: Excelente! 🎉',
          color: 'from-green-500 to-emerald-600',
          icon: CheckCircle,
          message: 'Você está no caminho certo! Continue assim!',
        };
      case 'bom':
        return {
          text: 'Ritmo: Bom! 🚀',
          color: 'from-cyan-500 to-blue-600',
          icon: Target,
          message: 'Mantenha o foco e a meta é sua!',
        };
      case 'acelerar':
        return {
          text: 'Ritmo: Acelerar! ⚡',
          color: 'from-yellow-500 to-orange-600',
          icon: Zap,
          message: 'Hora de aumentar o ritmo! Você consegue!',
        };
      default:
        return {
          text: 'Ritmo: Atenção! 🔥',
          color: 'from-red-500 to-pink-600',
          icon: AlertCircle,
          message: 'Foco total! Cada venda conta agora!',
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

      alert('✅ Backup exportado com sucesso! Guarde este arquivo em local seguro.');
    } catch (error) {
      console.error('Erro ao exportar:', error);
      alert('❌ Erro ao exportar backup. Tente novamente.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-lg">Carregando...</p>
        </div>
      </div>
    );
  }

  const ritmoConfig = projection ? getRitmoConfig(projection.ritmo) : null;
  const RitmoIcon = ritmoConfig?.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 pb-32">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-3 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent leading-tight">
            Treine. Melhore.<br />Venda mais.
          </h1>
          <p className="text-base sm:text-lg text-gray-400">
            Registre suas vendas, acompanhe sua projeção e receba táticas na hora.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
          <button
            onClick={() => onNavigate('register-sale')}
            className="p-4 sm:p-6 bg-gradient-to-br from-green-500/20 to-emerald-600/20 border-2 border-green-500/50 rounded-2xl hover:scale-105 transition-all active:scale-95"
          >
            <Plus className="w-8 h-8 sm:w-10 sm:h-10 text-green-400 mx-auto mb-2" />
            <p className="text-white font-bold text-sm sm:text-base">Vitória</p>
            <p className="text-green-400 text-xs sm:text-sm">Venda Realizada</p>
          </button>

          <button
            onClick={() => onNavigate('register-sale')}
            className="p-4 sm:p-6 bg-gradient-to-br from-red-500/20 to-pink-600/20 border-2 border-red-500/50 rounded-2xl hover:scale-105 transition-all active:scale-95"
          >
            <AlertCircle className="w-8 h-8 sm:w-10 sm:h-10 text-red-400 mx-auto mb-2" />
            <p className="text-white font-bold text-sm sm:text-base">Derrota</p>
            <p className="text-red-400 text-xs sm:text-sm">Não Converteu</p>
          </button>
        </div>

        {projection && ritmoConfig && RitmoIcon && (
          <div className={`mb-6 bg-gradient-to-r ${ritmoConfig.color} rounded-2xl p-6 shadow-xl animate-fade-in`}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3 flex-1">
                <RitmoIcon className="w-8 h-8 text-white" />
                <div>
                  <h3 className="text-lg font-bold text-white">{ritmoConfig.text}</h3>
                  <p className="text-sm text-white/90">{ritmoConfig.message}</p>
                </div>
              </div>
              <button
                onClick={() => onNavigate('meta-config')}
                className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors flex-shrink-0"
                title="Editar Meta"
              >
                <Settings className="w-5 h-5 text-white" />
              </button>
            </div>

            <div className="bg-black/20 rounded-xl p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-white/80">Vendido:</span>
                <span className="text-white font-bold">R$ {projection.totalVendido.toLocaleString('pt-BR')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/80">Meta:</span>
                <span className="text-white font-bold">R$ {projection.meta.toLocaleString('pt-BR')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/80">Progresso:</span>
                <span className="text-white font-bold">{projection.percentual.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/80">Dias Restantes:</span>
                <span className="text-white font-bold">{projection.diasRestantes}</span>
              </div>

              <div className="pt-2">
                <div className="h-3 bg-black/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(projection.percentual, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {!currentCycle && (
          <div className="mb-6 bg-yellow-500/10 border-2 border-yellow-500/50 rounded-2xl p-6">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-6 h-6 text-yellow-400 flex-shrink-0" />
              <div>
                <p className="text-yellow-300 font-semibold mb-2">Configure sua Meta</p>
                <p className="text-gray-300 text-sm mb-3">
                  Você ainda não tem um ciclo de meta ativo. Configure agora para acompanhar sua projeção!
                </p>
                <button
                  onClick={() => onNavigate('meta-config')}
                  className="px-4 py-2 bg-yellow-500 text-gray-900 font-bold rounded-lg hover:bg-yellow-400 transition-colors text-sm"
                >
                  Configurar Meta
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
          <button
            onClick={() => onNavigate('diretrix-coach')}
            className="p-5 sm:p-6 bg-gradient-to-br from-purple-500/20 to-pink-600/20 border-2 border-purple-500/50 rounded-2xl hover:scale-105 transition-all active:scale-95"
          >
            <MessageCircle className="w-8 h-8 sm:w-10 sm:h-10 text-purple-400 mx-auto mb-2" />
            <p className="text-white font-bold text-sm sm:text-base">Diretrix Coach</p>
            <p className="text-purple-300 text-xs sm:text-sm">Táticas de Venda</p>
          </button>

          <button
            onClick={() => onNavigate('meus-vips')}
            className="p-5 sm:p-6 bg-gradient-to-br from-yellow-500/20 to-orange-600/20 border-2 border-yellow-500/50 rounded-2xl hover:scale-105 transition-all active:scale-95"
          >
            <Star className="w-8 h-8 sm:w-10 sm:h-10 text-yellow-400 mx-auto mb-2" />
            <p className="text-white font-bold text-sm sm:text-base">Meus VIPs</p>
            <p className="text-yellow-300 text-xs sm:text-sm">Clientes Especiais</p>
          </button>
        </div>

        <button
          onClick={() => onNavigate('sales-list')}
          className="w-full p-5 sm:p-6 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border-2 border-cyan-500/50 rounded-2xl hover:scale-105 transition-all active:scale-95 mb-6"
        >
          <TrendingUp className="w-8 h-8 sm:w-10 sm:h-10 text-cyan-400 mx-auto mb-2" />
          <p className="text-white font-bold text-sm sm:text-base">Ver Minhas Vendas</p>
          <p className="text-cyan-300 text-xs sm:text-sm">Histórico completo</p>
        </button>

        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-cyan-500/30 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center space-x-3 mb-4">
            <Download className="w-6 h-6 text-cyan-400" />
            <h3 className="text-lg font-bold text-white">Backup de Segurança</h3>
          </div>
          <p className="text-gray-300 text-sm mb-4">
            ⚠️ <strong>IMPORTANTE:</strong> Faça backup dos seus dados periodicamente para não perder nada!
          </p>
          <button
            onClick={handleExport}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all active:scale-95"
          >
            Exportar Backup Agora
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
