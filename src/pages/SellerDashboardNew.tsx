import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Package, Target, Trophy, Award, GraduationCap, BarChart3, Plus } from 'lucide-react';
import { LineChart, PieChart, BarChart, ProgressBar } from '../components/Charts';
import { supabase } from '../lib/supabase';
import { Seller, Atendimento } from '../types';
import { useSellerStats } from '../hooks/useSellerStats';
import Logo from '../components/Logo';

interface SellerDashboardProps {
  onNavigate: (page: string) => void;
  user: Seller | null;
}

export default function SellerDashboard({ onNavigate, user }: SellerDashboardProps) {
  const [activeMenu, setActiveMenu] = useState('indicadores');
  const currentMonth = new Date().toISOString().slice(0, 7);
  const { stats, loading } = useSellerStats(user?.id, currentMonth);

  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAtendimento, setNewAtendimento] = useState({
    client_name: '',
    type: 'PA' as 'PA' | 'VA',
    status: 'pending' as 'pending' | 'converted' | 'lost',
    value: 0,
    notes: '',
  });

  useEffect(() => {
    if (user) {
      fetchAtendimentos();
    }
  }, [user]);

  async function fetchAtendimentos() {
    if (!user) return;

    const { data } = await supabase
      .from('atendimentos')
      .select('*')
      .eq('seller_id', user.id)
      .order('date', { ascending: false })
      .limit(10);

    if (data) {
      setAtendimentos(data);
    }
  }

  async function handleAddAtendimento(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;

    const { error } = await supabase
      .from('atendimentos')
      .insert({
        seller_id: user.id,
        ...newAtendimento,
        date: new Date().toISOString().split('T')[0],
      });

    if (!error) {
      setShowAddModal(false);
      setNewAtendimento({
        client_name: '',
        type: 'PA',
        status: 'pending',
        value: 0,
        notes: '',
      });
      fetchAtendimentos();
    }
  }

  const getBadgeColor = (badge: string | null) => {
    switch (badge) {
      case 'diamond':
        return 'from-cyan-400 to-blue-600';
      case 'gold':
        return 'from-yellow-400 to-orange-600';
      case 'silver':
        return 'from-gray-300 to-gray-500';
      case 'bronze':
        return 'from-orange-700 to-orange-900';
      default:
        return 'from-gray-600 to-gray-800';
    }
  };

  const getBadgeName = (badge: string | null) => {
    switch (badge) {
      case 'diamond':
        return 'Diamante';
      case 'gold':
        return 'Ouro';
      case 'silver':
        return 'Prata';
      case 'bronze':
        return 'Bronze';
      default:
        return 'Sem Badge';
    }
  };

  const menuItems = [
    { id: 'indicadores', label: 'Indicadores', icon: BarChart3 },
    { id: 'atendimentos', label: 'Atendimentos', icon: Package },
    { id: 'ranking', label: 'Ranking', icon: Trophy },
    { id: 'gincanas', label: 'Gincanas', icon: Award },
    { id: 'treinamento', label: 'Treinamento', icon: GraduationCap },
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20 flex items-center justify-center">
        <div className="text-white text-xl">Faça login para acessar o dashboard</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20 flex items-center justify-center">
        <div className="text-white text-xl">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pt-20">
      <div className="flex">
        <aside className="hidden md:block w-64 min-h-screen bg-slate-800/50 border-r border-cyan-500/20 pt-8">
          <div className="px-4 mb-6">
            <Logo variant="full" className="h-12" theme="light" />
          </div>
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
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                    Olá, <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">{user.name}</span>
                  </h1>
                  <p className="text-gray-400">Acompanhe seu desempenho e conquiste suas metas</p>
                </div>
                {stats?.badge && (
                  <div className={`px-4 py-2 rounded-xl bg-gradient-to-r ${getBadgeColor(stats.badge)} flex items-center space-x-2 shadow-lg`}>
                    <Award className="text-white" size={20} />
                    <span className="text-white font-bold">{getBadgeName(stats.badge)}</span>
                  </div>
                )}
              </div>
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

            {activeMenu === 'indicadores' && stats && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/30 rounded-xl p-6 hover:border-cyan-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">PA</span>
                      <Package className="text-cyan-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{stats.pa.toFixed(2)}</div>
                    <div className="text-xs text-gray-400">{stats.paCount} PAs este mês</div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-blue-500/30 rounded-xl p-6 hover:border-blue-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">VA</span>
                      <DollarSign className="text-blue-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">R$ {stats.va.toFixed(0)}</div>
                    <div className="text-xs text-gray-400">{stats.vaCount} VAs este mês</div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-green-500/30 rounded-xl p-6 hover:border-green-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">Taxa Conversão</span>
                      <Target className="text-green-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{stats.conversionRate.toFixed(1)}%</div>
                    <div className="text-xs text-gray-400">{stats.conversions} convertidos</div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-purple-500/30 rounded-xl p-6 hover:border-purple-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">Score</span>
                      <TrendingUp className="text-purple-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{stats.score.toFixed(0)}</div>
                    <div className="text-xs text-gray-400">Performance geral</div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4">Total de Vendas</h3>
                  <div className="text-4xl font-bold text-cyan-400 mb-2">
                    R$ {stats.totalValue.toLocaleString('pt-BR')}
                  </div>
                  <p className="text-gray-400">Valor total convertido este mês</p>
                </div>
              </div>
            )}

            {activeMenu === 'atendimentos' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">Meus Atendimentos</h2>
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all flex items-center space-x-2"
                    >
                      <Plus size={20} />
                      <span>Novo Atendimento</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {atendimentos.map((atendimento) => (
                      <div
                        key={atendimento.id}
                        className="bg-slate-700/30 border border-slate-600/30 rounded-xl p-4 hover:border-cyan-500/50 transition-all"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="text-white font-semibold mb-1">{atendimento.client_name}</h3>
                            <div className="flex items-center space-x-3 text-sm">
                              <span className={`px-2 py-1 rounded ${atendimento.type === 'PA' ? 'bg-cyan-500/20 text-cyan-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                {atendimento.type}
                              </span>
                              <span className={`px-2 py-1 rounded ${
                                atendimento.status === 'converted' ? 'bg-green-500/20 text-green-400' :
                                atendimento.status === 'lost' ? 'bg-red-500/20 text-red-400' :
                                'bg-yellow-500/20 text-yellow-400'
                              }`}>
                                {atendimento.status === 'converted' ? 'Convertido' : atendimento.status === 'lost' ? 'Perdido' : 'Pendente'}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-white font-bold">R$ {Number(atendimento.value).toLocaleString('pt-BR')}</div>
                            <div className="text-gray-400 text-sm">{new Date(atendimento.date).toLocaleDateString('pt-BR')}</div>
                          </div>
                        </div>
                        {atendimento.notes && (
                          <p className="text-gray-400 text-sm mt-2">{atendimento.notes}</p>
                        )}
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
                  <button
                    onClick={() => onNavigate('training')}
                    className="w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
                  >
                    Acessar Treinamentos Completos
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 border border-cyan-500/20 rounded-2xl p-6 max-w-md w-full">
            <h3 className="text-2xl font-bold text-white mb-6">Novo Atendimento</h3>
            <form onSubmit={handleAddAtendimento} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Nome do Cliente</label>
                <input
                  type="text"
                  value={newAtendimento.client_name}
                  onChange={(e) => setNewAtendimento({ ...newAtendimento, client_name: e.target.value })}
                  required
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Tipo</label>
                <select
                  value={newAtendimento.type}
                  onChange={(e) => setNewAtendimento({ ...newAtendimento, type: e.target.value as 'PA' | 'VA' })}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white"
                >
                  <option value="PA">PA</option>
                  <option value="VA">VA</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Status</label>
                <select
                  value={newAtendimento.status}
                  onChange={(e) => setNewAtendimento({ ...newAtendimento, status: e.target.value as any })}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white"
                >
                  <option value="pending">Pendente</option>
                  <option value="converted">Convertido</option>
                  <option value="lost">Perdido</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Valor (R$)</label>
                <input
                  type="number"
                  value={newAtendimento.value}
                  onChange={(e) => setNewAtendimento({ ...newAtendimento, value: Number(e.target.value) })}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Observações</label>
                <textarea
                  value={newAtendimento.notes}
                  onChange={(e) => setNewAtendimento({ ...newAtendimento, notes: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white"
                  rows={3}
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 bg-slate-700/50 text-white rounded-xl font-semibold hover:bg-slate-700 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
                >
                  Adicionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
