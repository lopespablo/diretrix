import { useState } from 'react';
import { TrendingUp, DollarSign, Package, Target, Trophy, Plus, X } from 'lucide-react';
import { getSellers, addSale, getLevelInfo, calculateProgress } from '../data/mockData';
import { LineChart, PieChart, BarChart, ProgressBar } from '../components/Charts';

interface SellerDashboardDemoProps {
  onNavigate: (page: string) => void;
}

export default function SellerDashboardDemo({ onNavigate }: SellerDashboardDemoProps) {
  const [sellers, setSellers] = useState(getSellers());
  const [selectedSeller] = useState(sellers[0]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSale, setNewSale] = useState({
    value: 0,
    pieces: 0,
    conversions: 0,
    attempts: 0,
  });

  const seller = sellers.find(s => s.id === selectedSeller.id) || selectedSeller;
  const levelInfo = getLevelInfo(seller.xp);
  const quotaProgress = calculateProgress(seller.sales, seller.quota);
  const conversionRate = seller.attempts > 0 ? ((seller.conversions / seller.attempts) * 100).toFixed(1) : 0;
  const daysLeft = 5;
  const remainingQuota = seller.quota - seller.sales;
  const dailyTarget = remainingQuota > 0 ? (remainingQuota / daysLeft).toFixed(2) : 0;

  const handleAddSale = () => {
    if (newSale.value > 0) {
      const updated = addSale(
        seller.id,
        newSale.value,
        newSale.pieces,
        newSale.conversions,
        newSale.attempts
      );
      setSellers([...updated]);
      setNewSale({ value: 0, pieces: 0, conversions: 0, attempts: 0 });
      setShowAddModal(false);
    }
  };

  const levelProgress = calculateProgress(seller.xp, levelInfo.next);

  const salesData = [
    { name: 'Seg', value: 1200 },
    { name: 'Ter', value: 1800 },
    { name: 'Qua', value: 2200 },
    { name: 'Qui', value: 950 },
    { name: 'Sex', value: seller.sales - 6150 },
  ];

  const productData = [
    { name: 'Calçados', value: 45, color: '#06b6d4' },
    { name: 'Roupas', value: 30, color: '#8b5cf6' },
    { name: 'Acessórios', value: 25, color: '#ec4899' },
  ];

  const topSellers = [...sellers].sort((a, b) => b.sales - a.sales).slice(0, 5);

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-1 sm:mb-2 break-words">
              Olá, <span className="bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">{seller.name.split(' ')[0]}</span>!
            </h1>
            <p className="text-sm sm:text-base text-gray-400">Aqui está seu desempenho</p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-500/50 hover:shadow-blue-500/70 hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <Plus size={20} />
            <span>Adicionar Venda</span>
          </button>
        </div>

        <div className="mb-8 p-6 bg-gradient-to-br from-purple-600/20 to-pink-600/20 border-2 border-purple-500 rounded-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold text-white mb-1">Nível {levelInfo.name} {levelInfo.icon}</h3>
              <p className="text-gray-300">XP: {seller.xp.toLocaleString('pt-BR')} / {levelInfo.next.toLocaleString('pt-BR')}</p>
            </div>
            <div className="text-6xl">{levelInfo.icon}</div>
          </div>
          <ProgressBar
            current={seller.xp}
            target={levelInfo.next}
            color={levelInfo.color}
            height="h-4"
            showPercentage
            animated
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="p-4 sm:p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl sm:rounded-2xl border border-blue-500/30 hover:border-blue-500 transition-all">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="p-2 sm:p-3 bg-blue-500/20 rounded-lg sm:rounded-xl">
                <Package className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
              </div>
              <span className="text-2xl sm:text-3xl font-bold text-white">{seller.pieces}</span>
            </div>
            <h3 className="text-gray-400 text-xs sm:text-sm">Peças Vendidas</h3>
            <p className="text-blue-400 text-xs mt-1">PA: {(seller.pieces / (seller.conversions || 1)).toFixed(1)}</p>
          </div>

          <div className="p-4 sm:p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl sm:rounded-2xl border border-green-500/30 hover:border-green-500 transition-all">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="p-2 sm:p-3 bg-green-500/20 rounded-lg sm:rounded-xl">
                <DollarSign className="w-5 h-5 sm:w-6 sm:h-6 text-green-400" />
              </div>
              <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-white">R$ {seller.sales.toLocaleString('pt-BR')}</span>
            </div>
            <h3 className="text-gray-400 text-xs sm:text-sm">Valor Total</h3>
            <p className="text-green-400 text-xs mt-1">VA: R$ {(seller.sales / (seller.conversions || 1)).toFixed(0)}</p>
          </div>

          <div className="p-4 sm:p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl sm:rounded-2xl border border-purple-500/30 hover:border-purple-500 transition-all">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="p-2 sm:p-3 bg-purple-500/20 rounded-lg sm:rounded-xl">
                <Target className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400" />
              </div>
              <span className="text-2xl sm:text-3xl font-bold text-white">{quotaProgress.toFixed(0)}%</span>
            </div>
            <h3 className="text-gray-400 text-xs sm:text-sm">% da Cota</h3>
            <p className="text-purple-400 text-xs mt-1">Meta: R$ {seller.quota.toLocaleString('pt-BR')}</p>
          </div>

          <div className="p-4 sm:p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl sm:rounded-2xl border border-pink-500/30 hover:border-pink-500 transition-all">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <div className="p-2 sm:p-3 bg-pink-500/20 rounded-lg sm:rounded-xl">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-pink-400" />
              </div>
              <span className="text-2xl sm:text-3xl font-bold text-white">{conversionRate}%</span>
            </div>
            <h3 className="text-gray-400 text-xs sm:text-sm">Taxa de Conversão</h3>
            <p className="text-pink-400 text-xs mt-1">{seller.conversions}/{seller.attempts} atendimentos</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="p-4 sm:p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl sm:rounded-2xl border border-gray-700">
            <h3 className="text-lg sm:text-xl font-bold text-white mb-4">Evolução de Vendas</h3>
            <div className="overflow-x-auto">
              <LineChart data={salesData} height={200} />
            </div>
          </div>

          <div className="p-4 sm:p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl sm:rounded-2xl border border-gray-700">
            <h3 className="text-lg sm:text-xl font-bold text-white mb-4">Produtos Vendidos</h3>
            <div className="overflow-x-auto">
              <PieChart data={productData} height={200} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="p-4 sm:p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl sm:rounded-2xl border border-gray-700">
            <h3 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6">Meta da Semana</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">Faltam</span>
                <span className="text-2xl font-bold text-white">R$ {remainingQuota > 0 ? remainingQuota.toLocaleString('pt-BR') : 0}</span>
              </div>
              <ProgressBar current={seller.sales} target={seller.quota} color="#06b6d4" height="h-6" showPercentage />
              <div className="p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
                <p className="text-gray-400 text-sm mb-1">VD (Venda Diária) recomendada:</p>
                <p className="text-2xl font-bold text-cyan-400">R$ {dailyTarget}</p>
                <p className="text-xs text-gray-500 mt-1">Para bater a meta em {daysLeft} dias</p>
              </div>
            </div>
          </div>

          <div className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Top 5 Vendedores</h3>
              <Trophy className="w-6 h-6 text-yellow-400" />
            </div>
            <div className="space-y-3">
              {topSellers.map((s, index) => {
                const info = getLevelInfo(s.xp);
                return (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between p-4 rounded-xl ${
                      s.id === seller.id
                        ? 'bg-gradient-to-r from-cyan-500/20 to-purple-600/20 border-2 border-cyan-500'
                        : 'bg-gray-800/50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className={`text-2xl font-bold ${
                        index === 0 ? 'text-yellow-400' :
                        index === 1 ? 'text-gray-300' :
                        index === 2 ? 'text-orange-400' :
                        'text-gray-500'
                      }`}>
                        #{index + 1}
                      </span>
                      <div>
                        <p className="text-white font-semibold">{s.name}</p>
                        <p className="text-xs text-gray-400">R$ {s.sales.toLocaleString('pt-BR')}</p>
                      </div>
                    </div>
                    <span className="text-2xl">{info.icon}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-blue-500 rounded-xl sm:rounded-2xl p-6 sm:p-8 max-w-md w-full my-8">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-white">Adicionar Venda</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" />
              </button>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-300 mb-2">Valor da Venda (R$)</label>
                <input
                  type="number"
                  value={newSale.value || ''}
                  onChange={(e) => setNewSale({ ...newSale, value: Number(e.target.value) })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-700 border border-gray-600 rounded-lg sm:rounded-xl text-white text-sm sm:text-base focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-300 mb-2">Peças Vendidas</label>
                <input
                  type="number"
                  value={newSale.pieces || ''}
                  onChange={(e) => setNewSale({ ...newSale, pieces: Number(e.target.value) })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-700 border border-gray-600 rounded-lg sm:rounded-xl text-white text-sm sm:text-base focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-300 mb-2">Atendimentos com Venda</label>
                <input
                  type="number"
                  value={newSale.conversions || ''}
                  onChange={(e) => setNewSale({ ...newSale, conversions: Number(e.target.value) })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-700 border border-gray-600 rounded-lg sm:rounded-xl text-white text-sm sm:text-base focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-300 mb-2">Total de Atendimentos</label>
                <input
                  type="number"
                  value={newSale.attempts || ''}
                  onChange={(e) => setNewSale({ ...newSale, attempts: Number(e.target.value) })}
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 bg-gray-700 border border-gray-600 rounded-lg sm:rounded-xl text-white text-sm sm:text-base focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="0"
                />
              </div>

              <button
                onClick={handleAddSale}
                className="w-full py-2.5 sm:py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg sm:rounded-xl font-semibold text-sm sm:text-base shadow-lg hover:shadow-blue-500/50 transition-all"
              >
                Adicionar Venda
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
