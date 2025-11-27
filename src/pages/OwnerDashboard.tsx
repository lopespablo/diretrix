import { useState } from 'react';
import { Users, DollarSign, TrendingUp, Award, Star, Calendar, Gift } from 'lucide-react';
import { BarChart, PieChart, LineChart, ProgressBar } from '../components/Charts';

import { Seller } from '../types';
import Logo from '../components/Logo';

interface OwnerDashboardProps {
  onNavigate: (page: string) => void;
  user: Seller | null;
}

export default function OwnerDashboard({ onNavigate }: OwnerDashboardProps) {
  const [activeMenu, setActiveMenu] = useState('vendas');

  const teamData = {
    totalSales: 142500,
    totalTarget: 175000,
    activeSellers: 5,
    avgTicket: 850,
    conversionRate: 68.5,
  };

  const sellersPerformance = [
    { label: 'Maria S.', value: 42500 },
    { label: 'João S.', value: 28500 },
    { label: 'Pedro C.', value: 25800 },
    { label: 'Ana L.', value: 22300 },
    { label: 'Carlos S.', value: 18900 },
  ];

  const productSales = [
    { label: 'Produto A', value: 54200 },
    { label: 'Produto B', value: 38100 },
    { label: 'Produto C', value: 28600 },
    { label: 'Produto D', value: 21600 },
  ];

  const weekSales = [
    { label: 'Dom', value: 8500 },
    { label: 'Seg', value: 18200 },
    { label: 'Ter', value: 22100 },
    { label: 'Qua', value: 28800 },
    { label: 'Qui', value: 24850 },
    { label: 'Sex', value: 31200 },
    { label: 'Sáb', value: 18850 },
  ];

  const teamRanking = [
    { id: 1, name: 'Maria Santos', sales: 42500, quota: 35000, quotaPercent: 121, position: 1 },
    { id: 2, name: 'João Silva', sales: 28500, quota: 35000, quotaPercent: 81, position: 2 },
    { id: 3, name: 'Pedro Costa', sales: 25800, quota: 35000, quotaPercent: 74, position: 3 },
    { id: 4, name: 'Ana Lima', sales: 22300, quota: 35000, quotaPercent: 64, position: 4 },
    { id: 5, name: 'Carlos Souza', sales: 18900, quota: 35000, quotaPercent: 54, position: 5 },
  ];

  const activeChallenges = [
    {
      id: 1,
      title: 'Desafio Mensal 200k',
      description: 'Primeira equipe a bater R$ 200.000 no mês',
      target: 200000,
      current: 142500,
      reward: 'Churrasco para toda equipe',
      endDate: '2025-10-31',
    },
    {
      id: 2,
      title: 'Maior Ticket',
      description: 'Vendedor com maior venda única da semana',
      target: 5000,
      current: 3800,
      reward: 'Vale-presente R$ 300',
      endDate: '2025-10-13',
    },
  ];

  const vipCustomers = [
    { id: 1, name: 'Roberto Almeida', age: 45, birthday: '1980-03-15', preferences: 'Produtos premium' },
    { id: 2, name: 'Patricia Oliveira', age: 38, birthday: '1987-07-22', preferences: 'Promoções exclusivas' },
    { id: 3, name: 'Fernando Costa', age: 52, birthday: '1973-11-08', preferences: 'Lançamentos' },
    { id: 4, name: 'Juliana Martins', age: 41, birthday: '1984-05-19', preferences: 'Atendimento personalizado' },
  ];

  const menuItems = [
    { id: 'vendas', label: 'Vendas Totais', icon: DollarSign },
    { id: 'ranking', label: 'Ranking da Equipe', icon: Award },
    { id: 'gincanas', label: 'Gincanas', icon: Gift },
    { id: 'vip', label: 'Cadastros VIP', icon: Star },
  ];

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
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Dashboard do{' '}
                <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  Administrador
                </span>
              </h1>
              <p className="text-gray-400">Gerencie sua equipe e acompanhe o desempenho geral</p>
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

            {activeMenu === 'vendas' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/30 rounded-xl p-6 hover:border-cyan-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">Vendas Totais</span>
                      <DollarSign className="text-cyan-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">
                      R$ {(teamData.totalSales / 1000).toFixed(0)}k
                    </div>
                    <div className="text-xs text-gray-400">Esta semana</div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-blue-500/30 rounded-xl p-6 hover:border-blue-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">Meta Equipe</span>
                      <TrendingUp className="text-blue-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">
                      {((teamData.totalSales / teamData.totalTarget) * 100).toFixed(0)}%
                    </div>
                    <div className="text-xs text-gray-400">R$ {(teamData.totalTarget / 1000).toFixed(0)}k meta</div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-purple-500/30 rounded-xl p-6 hover:border-purple-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">Vendedores</span>
                      <Users className="text-purple-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">{teamData.activeSellers}</div>
                    <div className="text-xs text-gray-400">Ativos</div>
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-green-500/30 rounded-xl p-6 hover:border-green-500 transition-all">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-gray-400 text-sm font-medium">Ticket Médio</span>
                      <TrendingUp className="text-green-400" size={20} />
                    </div>
                    <div className="text-3xl font-bold text-white mb-1">R$ {teamData.avgTicket}</div>
                    <div className="text-xs text-gray-400">Por venda</div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                  <h3 className="text-xl font-bold text-white mb-6">Vendas da Semana</h3>
                  <LineChart data={weekSales} height={200} />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-blue-500/20 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-white mb-6">Performance por Vendedor</h3>
                    <BarChart data={sellersPerformance} height={220} />
                  </div>

                  <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-purple-500/20 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-white mb-6">Vendas por Produto</h3>
                    <PieChart data={productSales} height={180} />
                  </div>
                </div>
              </div>
            )}

            {activeMenu === 'ranking' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                  <h2 className="text-2xl font-bold text-white mb-6">Ranking da Equipe - Semana</h2>
                  <div className="space-y-4">
                    {teamRanking.map((seller) => (
                      <div
                        key={seller.id}
                        className={`p-5 rounded-xl border transition-all ${
                          seller.position === 1
                            ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/50'
                            : 'bg-slate-700/30 border-slate-600/30 hover:border-cyan-500/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center space-x-4">
                            <div
                              className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                                seller.position === 1
                                  ? 'bg-gradient-to-br from-yellow-500 to-orange-600 text-white shadow-lg shadow-yellow-500/50'
                                  : 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white'
                              }`}
                            >
                              {seller.position}
                            </div>
                            <div>
                              <div className="font-semibold text-white text-lg">{seller.name}</div>
                              <div className="text-sm text-gray-400">
                                R$ {seller.sales.toLocaleString()}
                              </div>
                            </div>
                          </div>
                          {seller.position === 1 && <Award className="text-yellow-500" size={28} />}
                        </div>
                        <ProgressBar
                          current={seller.sales}
                          target={seller.quota}
                          color={seller.quotaPercent >= 100 ? 'green' : 'cyan'}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeMenu === 'gincanas' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">Gincanas Ativas</h2>
                    <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all">
                      Criar Nova
                    </button>
                  </div>
                  <div className="space-y-6">
                    {activeChallenges.map((challenge) => (
                      <div
                        key={challenge.id}
                        className="bg-slate-700/30 border border-slate-600/30 rounded-xl p-6 hover:border-cyan-500/50 transition-all"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h3 className="text-xl font-bold text-white mb-2">{challenge.title}</h3>
                            <p className="text-gray-400 mb-3">{challenge.description}</p>
                            <div className="flex items-center space-x-4 text-sm">
                              <div className="flex items-center space-x-2 text-yellow-400">
                                <Gift size={16} />
                                <span>{challenge.reward}</span>
                              </div>
                              <div className="flex items-center space-x-2 text-gray-400">
                                <Calendar size={16} />
                                <span>Até {new Date(challenge.endDate).toLocaleDateString('pt-BR')}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <ProgressBar
                          current={challenge.current}
                          target={challenge.target}
                          color="purple"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeMenu === 'vip' && (
              <div className="space-y-6">
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-cyan-500/20 rounded-xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">Clientes VIP</h2>
                    <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all">
                      Adicionar VIP
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-600">
                          <th className="text-left py-3 px-4 text-gray-400 font-semibold">Nome</th>
                          <th className="text-left py-3 px-4 text-gray-400 font-semibold">Idade</th>
                          <th className="text-left py-3 px-4 text-gray-400 font-semibold">Aniversário</th>
                          <th className="text-left py-3 px-4 text-gray-400 font-semibold">Preferências</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vipCustomers.map((customer) => (
                          <tr
                            key={customer.id}
                            className="border-b border-slate-700/50 hover:bg-slate-700/20 transition-colors"
                          >
                            <td className="py-4 px-4">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center">
                                  <Star className="text-white" size={18} />
                                </div>
                                <span className="text-white font-medium">{customer.name}</span>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-gray-300">{customer.age} anos</td>
                            <td className="py-4 px-4 text-gray-300">
                              {new Date(customer.birthday).toLocaleDateString('pt-BR')}
                            </td>
                            <td className="py-4 px-4 text-gray-400">{customer.preferences}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
