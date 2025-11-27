import { useState } from 'react';
import { TrendingUp, DollarSign, Package, Target, Trophy, Award, GraduationCap, BarChart3 } from 'lucide-react';
import { LineChart, PieChart, BarChart, ProgressBar } from '../components/Charts';

interface SellerDashboardProps {
  onNavigate: (page: string) => void;
}

export default function SellerDashboard({ onNavigate }: SellerDashboardProps) {
  const [activeMenu, setActiveMenu] = useState('indicadores');

  const sellerData = {
    name: 'João Silva',
    dailySales: 4850,
    dailyQuota: 5000,
    weeklySales: 28500,
    weeklyQuota: 35000,
    pieces: 42,
    appointments: 58,
    conversionRate: 72.4,
  };

  const salesTimeline = [
    { label: 'Seg', value: 3200 },
    { label: 'Ter', value: 4100 },
    { label: 'Qua', value: 5800 },
    { label: 'Qui', value: 4850 },
    { label: 'Sex', value: 6200 },
    { label: 'Sáb', value: 4350 },
  ];

  const productData = [
    { label: 'Produto A', value: 12500 },
    { label: 'Produto B', value: 8300 },
    { label: 'Produto C', value: 5200 },
    { label: 'Produto D', value: 2500 },
  ];

  const ranking = [
    { position: 1, name: 'Maria Santos', sales: 42500, highlight: true },
    { position: 2, name: 'João Silva', sales: 28500, isCurrentUser: true },
    { position: 3, name: 'Pedro Costa', sales: 25800 },
    { position: 4, name: 'Ana Lima', sales: 22300 },
    { position: 5, name: 'Carlos Souza', sales: 18900 },
  ];

  const challenges = [
    { id: 1, title: 'Meta Semanal 40k', current: 28500, target: 40000, reward: 'Bônus R$ 500', active: true },
    { id: 2, title: 'Vendedor do Mês', current: 28500, target: 50000, reward: 'Prêmio Especial', active: true },
    { id: 3, title: '50 Peças em uma Semana', current: 42, target: 50, reward: 'Dia de Folga', active: true },
  ];

  const trainingModules = [
    { id: 1, title: 'Fundamentos de Vendas', completed: true, type: 'video' },
    { id: 2, title: 'Técnicas de Persuasão', completed: true, type: 'pdf' },
    { id: 3, title: 'Fechamento de Vendas', completed: false, type: 'video' },
    { id: 4, title: 'Gestão de Objeções', completed: false, type: 'slides' },
    { id: 5, title: 'Pós-Venda Eficiente', completed: false, type: 'video' },
  ];

  const pa = (sellerData.pieces / sellerData.appointments).toFixed(2);
  const va = (sellerData.dailySales / sellerData.appointments).toFixed(2);
  const quotaPercent = (sellerData.dailySales / sellerData.dailyQuota) * 100;
  const remainingQuota = sellerData.dailyQuota - sellerData.dailySales;
  const daysRemaining = 3;
  const vdQuota = (remainingQuota / daysRemaining).toFixed(2);

  const menuItems = [
    { id: 'indicadores', label: 'Indicadores', icon: BarChart3 },
    { id: 'ranking', label: 'Ranking', icon: Trophy },
    { id: 'gincanas', label: 'Gincanas', icon: Award },
    { id: 'treinamento', label: 'Treinamento', icon: GraduationCap },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20">
      <div className="flex">
        <aside className="hidden md:block w-64 min-h-screen bg-slate-800/50 border-r border-cyan-500/20 pt-8">
          <div className="px-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveMenu(item.id)}
                  className={`w-full px-4 py-3 rounded-xl flex items-center space-x-3 transition-all duration-300 ${
                    activeMenu === item.id
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/50'
                      : 'text-gray-400 hover:text-white hover:bg-slate-700/50'
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Olá, <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">{sellerData.name}</span>
              </h1>
              <p className="text-gray-400">Acompanhe seu desempenho e conquiste suas metas</p>
            </div>

            <div className="mb-8">
              <ProgressBar
                current={sellerData.dailySales}
                target={sellerData.dailyQuota}
                label="Cota Diária"
                color="cyan"
              />
            </div>

            <div className="md:hidden mb-6">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveMenu(item.id)}
                      className={`px-4 py-2 rounded-xl flex items-center space-x-2 whitespace-nowrap transition-all duration-300 ${
                        activeMenu === item.id
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/50'
                          : 'text-gray-400 bg-slate-700/50'
                      }`}
                    >
                      <Icon size={18} />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {activeMenu === 'indicadores' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/30 rounded-xl p-6 hover:border-cyan-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">PA</span>
                      <Package className="text-cyan-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{pa}</div>
                    <div className="text-xs text-gray-400">Peças / Atend.</div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-blue-500/30 rounded-xl p-6 hover:border-blue-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">VA</span>
                      <DollarSign className="text-blue-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">R$ {va}</div>
                    <div className="text-xs text-gray-400">Valor / Atend.</div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-purple-500/30 rounded-xl p-6 hover:border-purple-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">% Cota</span>
                      <Target className="text-purple-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{quotaPercent.toFixed(1)}%</div>
                    <div className="text-xs text-gray-400">Cota Atingida</div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-green-500/30 rounded-xl p-6 hover:border-green-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">VD Cota</span>
                      <TrendingUp className="text-green-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">R$ {vdQuota}</div>
                    <div className="text-xs text-gray-400">Vender/Dia</div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-white mb-6">Vendas da Semana</h3>
                    <LineChart data={salesTimeline} height={200} />
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-blue-500/20 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-white mb-6">Produtos Vendidos</h3>
                    <PieChart data={productData} height={180} />
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-purple-500/20 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-6">Performance vs Equipe</h3>
                  <BarChart
                    data={[
                      { label: 'Você', value: sellerData.weeklySales },
                      { label: 'Média Equipe', value: 25000 },
                      { label: 'Meta', value: sellerData.weeklyQuota },
                    ]}
                    height={200}
                  />
                </div>
              </div>
            )}

            {activeMenu === 'ranking' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                  <h2 className="text-2xl font-bold text-white mb-6">Ranking Semanal</h2>
                  <div className="space-y-3">
                    {ranking.map((seller) => (
                      <div
                        key={seller.position}
                        className={`p-4 rounded-xl flex items-center justify-between transition-all ${
                          seller.highlight
                            ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50'
                            : seller.isCurrentUser
                            ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/50'
                            : 'bg-slate-700/30 border border-slate-600/30'
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                              seller.highlight
                                ? 'bg-gradient-to-br from-yellow-500 to-orange-600 text-white'
                                : seller.isCurrentUser
                                ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white'
                                : 'bg-slate-600 text-gray-300'
                            }`}
                          >
                            {seller.position}
                          </div>
                          <div>
                            <div className="font-semibold text-white">
                              {seller.name}
                              {seller.isCurrentUser && (
                                <span className="ml-2 text-xs text-cyan-400">(Você)</span>
                              )}
                            </div>
                            <div className="text-sm text-gray-400">
                              R$ {seller.sales.toLocaleString()}
                            </div>
                          </div>
                        </div>
                        {seller.highlight && <Trophy className="text-yellow-500" size={24} />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeMenu === 'gincanas' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                  <h2 className="text-2xl font-bold text-white mb-6">Desafios Ativos</h2>
                  <div className="space-y-6">
                    {challenges.map((challenge) => (
                      <div
                        key={challenge.id}
                        className="bg-slate-700/30 border border-slate-600/30 rounded-xl p-6 hover:border-cyan-500/50 transition-all"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold text-white mb-2">{challenge.title}</h3>
                            <p className="text-sm text-yellow-400 flex items-center space-x-2">
                              <Award size={16} />
                              <span>{challenge.reward}</span>
                            </p>
                          </div>
                          <div
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              challenge.active
                                ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                                : 'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                            }`}
                          >
                            {challenge.active ? 'Ativo' : 'Concluído'}
                          </div>
                        </div>
                        <ProgressBar
                          current={challenge.current}
                          target={challenge.target}
                          color={challenge.current >= challenge.target ? 'green' : 'purple'}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeMenu === 'treinamento' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                  <h2 className="text-2xl font-bold text-white mb-6">Módulos de Treinamento</h2>
                  <div className="space-y-3">
                    {trainingModules.map((module) => (
                      <div
                        key={module.id}
                        onClick={() => onNavigate('training')}
                        className={`p-4 rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                          module.completed
                            ? 'bg-green-500/10 border border-green-500/30 hover:border-green-500/50'
                            : 'bg-slate-700/30 border border-slate-600/30 hover:border-cyan-500/50'
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              module.completed
                                ? 'bg-green-500/20 text-green-400'
                                : 'bg-cyan-500/20 text-cyan-400'
                            }`}
                          >
                            <GraduationCap size={20} />
                          </div>
                          <div>
                            <div className="font-semibold text-white">{module.title}</div>
                            <div className="text-sm text-gray-400 capitalize">{module.type}</div>
                          </div>
                        </div>
                        {module.completed && (
                          <div className="text-green-400 font-semibold text-sm">Concluído</div>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-white font-semibold">Progresso Total</span>
                      <span className="text-cyan-400 font-bold">
                        {((trainingModules.filter((m) => m.completed).length / trainingModules.length) * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
