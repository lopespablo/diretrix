import { useState } from 'react';
import { Users, DollarSign, TrendingUp, Trophy, Target, Edit2, Save } from 'lucide-react';
import { getSellers, updateQuota, getLevelInfo } from '../data/mockData';
import { BarChart, LineChart, PieChart, ProgressBar } from '../components/Charts';

interface OwnerDashboardDemoProps {
  onNavigate: (page: string) => void;
}

export default function OwnerDashboardDemo({ onNavigate }: OwnerDashboardDemoProps) {
  const [sellers, setSellers] = useState(getSellers());
  const [editingQuota, setEditingQuota] = useState<string | null>(null);
  const [newQuota, setNewQuota] = useState(0);

  const totalSales = sellers.reduce((sum, s) => sum + s.sales, 0);
  const totalQuota = sellers.reduce((sum, s) => sum + s.quota, 0);
  const avgSale = totalSales / sellers.length;
  const topSeller = [...sellers].sort((a, b) => b.sales - a.sales)[0];
  const quotaProgress = (totalSales / totalQuota) * 100;

  const handleUpdateQuota = (sellerId: string) => {
    const updated = updateQuota(sellerId, newQuota);
    setSellers([...updated]);
    setEditingQuota(null);
  };

  const sellerComparison = sellers.map(s => ({
    name: s.name.split(' ')[0],
    value: s.sales,
  }));

  const salesByDay = [
    { name: 'Seg', value: 8500 },
    { name: 'Ter', value: 12000 },
    { name: 'Qua', value: 15200 },
    { name: 'Qui', value: 9800 },
    { name: 'Sex', value: totalSales - 45500 },
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Dashboard do <span className="bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">Administrador</span>
          </h1>
          <p className="text-gray-400">Visão geral do desempenho da equipe</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-purple-500/30">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <DollarSign className="w-6 h-6 text-purple-400" />
              </div>
              <span className="text-3xl font-bold text-white">R$ {totalSales.toLocaleString('pt-BR')}</span>
            </div>
            <h3 className="text-gray-400 text-sm">Vendas Totais</h3>
            <p className="text-purple-400 text-xs mt-1">Da equipe esta semana</p>
          </div>

          <div className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-green-500/30">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-xl">
                <Target className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-3xl font-bold text-white">{quotaProgress.toFixed(0)}%</span>
            </div>
            <h3 className="text-gray-400 text-sm">% da Meta</h3>
            <p className="text-green-400 text-xs mt-1">Meta: R$ {totalQuota.toLocaleString('pt-BR')}</p>
          </div>

          <div className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-yellow-500/30">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-xl">
                <Trophy className="w-6 h-6 text-yellow-400" />
              </div>
              <span className="text-xl font-bold text-white">{topSeller.name.split(' ')[0]}</span>
            </div>
            <h3 className="text-gray-400 text-sm">Melhor Vendedor</h3>
            <p className="text-yellow-400 text-xs mt-1">R$ {topSeller.sales.toLocaleString('pt-BR')}</p>
          </div>

          <div className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-cyan-500/30">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-cyan-500/20 rounded-xl">
                <TrendingUp className="w-6 h-6 text-cyan-400" />
              </div>
              <span className="text-3xl font-bold text-white">R$ {avgSale.toFixed(0)}</span>
            </div>
            <h3 className="text-gray-400 text-sm">Ticket Médio</h3>
            <p className="text-cyan-400 text-xs mt-1">Por vendedor</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4">Comparação de Vendedores</h3>
            <BarChart data={sellerComparison} height={300} />
          </div>

          <div className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700">
            <h3 className="text-xl font-bold text-white mb-4">Evolução Semanal</h3>
            <LineChart data={salesByDay} height={300} />
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Gestão da Equipe</h3>
            <Users className="w-6 h-6 text-purple-400" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-4 px-4 text-gray-400 font-semibold">Vendedor</th>
                  <th className="text-right py-4 px-4 text-gray-400 font-semibold">Vendas</th>
                  <th className="text-right py-4 px-4 text-gray-400 font-semibold">Peças</th>
                  <th className="text-right py-4 px-4 text-gray-400 font-semibold">Meta</th>
                  <th className="text-center py-4 px-4 text-gray-400 font-semibold">% Cota</th>
                  <th className="text-center py-4 px-4 text-gray-400 font-semibold">Nível</th>
                  <th className="text-center py-4 px-4 text-gray-400 font-semibold">Ação</th>
                </tr>
              </thead>
              <tbody>
                {sellers.map((seller) => {
                  const progress = (seller.sales / seller.quota) * 100;
                  const levelInfo = getLevelInfo(seller.xp);
                  return (
                    <tr key={seller.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                      <td className="py-4 px-4">
                        <span className="text-white font-medium">{seller.name}</span>
                      </td>
                      <td className="text-right py-4 px-4 text-white font-semibold">
                        R$ {seller.sales.toLocaleString('pt-BR')}
                      </td>
                      <td className="text-right py-4 px-4 text-gray-300">{seller.pieces}</td>
                      <td className="text-right py-4 px-4">
                        {editingQuota === seller.id ? (
                          <input
                            type="number"
                            value={newQuota}
                            onChange={(e) => setNewQuota(Number(e.target.value))}
                            className="w-24 px-2 py-1 bg-gray-700 border border-cyan-500 rounded text-white text-sm"
                          />
                        ) : (
                          <span className="text-gray-300">R$ {seller.quota.toLocaleString('pt-BR')}</span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex flex-col items-center">
                          <span className={`font-bold ${
                            progress >= 100 ? 'text-green-400' :
                            progress >= 75 ? 'text-yellow-400' :
                            'text-red-400'
                          }`}>
                            {progress.toFixed(0)}%
                          </span>
                          <div className="w-full mt-1">
                            <ProgressBar
                              current={seller.sales}
                              target={seller.quota}
                              color={progress >= 100 ? '#10b981' : progress >= 75 ? '#fbbf24' : '#ef4444'}
                              height="h-2"
                            />
                          </div>
                        </div>
                      </td>
                      <td className="text-center py-4 px-4">
                        <span className="text-2xl">{levelInfo.icon}</span>
                        <p className="text-xs text-gray-400 mt-1">{levelInfo.name}</p>
                      </td>
                      <td className="text-center py-4 px-4">
                        {editingQuota === seller.id ? (
                          <button
                            onClick={() => handleUpdateQuota(seller.id)}
                            className="p-2 bg-green-500/20 hover:bg-green-500/30 rounded-lg transition-colors"
                          >
                            <Save className="w-4 h-4 text-green-400" />
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingQuota(seller.id);
                              setNewQuota(seller.quota);
                            }}
                            className="p-2 bg-cyan-500/20 hover:bg-cyan-500/30 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4 text-cyan-400" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
