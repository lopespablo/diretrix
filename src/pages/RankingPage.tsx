import { Trophy, TrendingUp, Award, Target } from 'lucide-react';
import { getSellers, getChallenges, getLevelInfo, calculateProgress } from '../data/mockData';
import { ProgressBar } from '../components/Charts';

interface RankingPageProps {
  onNavigate: (page: string) => void;
}

export default function RankingPage({ onNavigate }: RankingPageProps) {
  const sellers = getSellers().sort((a, b) => b.sales - a.sales);
  const challenges = getChallenges();

  const getMedalColor = (position: number) => {
    switch (position) {
      case 0:
        return 'from-yellow-400 to-yellow-600';
      case 1:
        return 'from-gray-300 to-gray-500';
      case 2:
        return 'from-orange-400 to-orange-600';
      default:
        return 'from-gray-600 to-gray-800';
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            Ranking e <span className="bg-gradient-to-r from-yellow-400 to-orange-600 bg-clip-text text-transparent">Gincanas</span>
          </h1>
          <p className="text-gray-400">Acompanhe a competição e conquiste prêmios!</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {sellers.slice(0, 3).map((seller, index) => {
            const levelInfo = getLevelInfo(seller.xp);
            return (
              <div
                key={seller.id}
                className={`relative p-6 bg-gradient-to-br ${
                  index === 0 ? 'from-yellow-500/20 to-orange-600/20 border-yellow-500' :
                  index === 1 ? 'from-gray-400/20 to-gray-600/20 border-gray-400' :
                  'from-orange-400/20 to-orange-600/20 border-orange-500'
                } border-2 rounded-2xl`}
              >
                {index === 0 && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-yellow-400 to-orange-600 rounded-full">
                    <span className="text-white font-bold text-sm">👑 LÍDER</span>
                  </div>
                )}

                <div className="flex items-center justify-between mb-4">
                  <div className={`w-16 h-16 bg-gradient-to-br ${getMedalColor(index)} rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-lg`}>
                    #{index + 1}
                  </div>
                  <span className="text-5xl">{levelInfo.icon}</span>
                </div>

                <h3 className="text-2xl font-bold text-white mb-2">{seller.name}</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Vendas:</span>
                    <span className="text-white font-semibold">R$ {seller.sales.toLocaleString('pt-BR')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Peças:</span>
                    <span className="text-white font-semibold">{seller.pieces}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Nível:</span>
                    <span className="text-white font-semibold">{levelInfo.name} {levelInfo.icon}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-gray-400">XP</span>
                    <span className="text-white">{seller.xp.toLocaleString('pt-BR')} / {levelInfo.next.toLocaleString('pt-BR')}</span>
                  </div>
                  <ProgressBar
                    current={seller.xp}
                    target={levelInfo.next}
                    color={levelInfo.color}
                    height="h-3"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-gray-700">
            <div className="flex items-center space-x-3 mb-6">
              <Trophy className="w-8 h-8 text-yellow-400" />
              <h2 className="text-2xl font-bold text-white">Ranking Geral</h2>
            </div>

            <div className="space-y-3">
              {sellers.map((seller, index) => {
                const levelInfo = getLevelInfo(seller.xp);
                const quotaProgress = calculateProgress(seller.sales, seller.quota);
                return (
                  <div
                    key={seller.id}
                    className={`p-4 rounded-xl transition-all ${
                      index < 3
                        ? 'bg-gradient-to-r from-cyan-500/10 to-purple-600/10 border border-cyan-500/30'
                        : 'bg-gray-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-4">
                        <span className={`text-2xl font-bold ${
                          index === 0 ? 'text-yellow-400' :
                          index === 1 ? 'text-gray-300' :
                          index === 2 ? 'text-orange-400' :
                          'text-gray-500'
                        }`}>
                          #{index + 1}
                        </span>
                        <div>
                          <p className="text-white font-semibold">{seller.name}</p>
                          <p className="text-xs text-gray-400">{levelInfo.name} {levelInfo.icon}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-white font-bold">R$ {seller.sales.toLocaleString('pt-BR')}</p>
                        <p className="text-xs text-gray-400">{seller.pieces} peças</p>
                      </div>
                    </div>
                    <ProgressBar
                      current={seller.sales}
                      target={seller.quota}
                      color={levelInfo.color}
                      height="h-2"
                      showPercentage
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            {challenges.map((challenge) => {
              const totalProgress = sellers.reduce((sum, s) => sum + s.sales, 0);
              const progress = calculateProgress(totalProgress, challenge.goal);

              return (
                <div
                  key={challenge.id}
                  className="p-6 bg-gradient-to-br from-purple-600/20 to-pink-600/20 border-2 border-purple-500 rounded-2xl"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center space-x-2 mb-2">
                        <Award className="w-6 h-6 text-purple-400" />
                        <h3 className="text-xl font-bold text-white">{challenge.name}</h3>
                      </div>
                      <p className="text-gray-300 text-sm mb-2">{challenge.prize}</p>
                      <div className="flex items-center space-x-2 text-xs text-gray-400">
                        <Target size={14} />
                        <span>Meta: R$ {challenge.goal.toLocaleString('pt-BR')}</span>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                      challenge.active ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {challenge.active ? 'ATIVA' : 'ENCERRADA'}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Progresso Total</span>
                      <span className="text-white font-semibold">R$ {totalProgress.toLocaleString('pt-BR')}</span>
                    </div>
                    <ProgressBar
                      current={totalProgress}
                      target={challenge.goal}
                      color="#a855f7"
                      height="h-4"
                      showPercentage
                      animated
                    />
                    <p className="text-xs text-gray-400">
                      Faltam R$ {(challenge.goal - totalProgress).toLocaleString('pt-BR')} para completar
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-purple-500/30">
                    <h4 className="text-sm font-semibold text-gray-300 mb-3">Progresso Individual</h4>
                    <div className="space-y-2">
                      {sellers.slice(0, 3).map((seller) => {
                        const individualProgress = (seller.sales / challenge.goal) * 100;
                        return (
                          <div key={seller.id} className="flex items-center justify-between text-xs">
                            <span className="text-gray-400 w-24 truncate">{seller.name.split(' ')[0]}</span>
                            <div className="flex-1 mx-2">
                              <ProgressBar
                                current={seller.sales}
                                target={challenge.goal}
                                color="#a855f7"
                                height="h-2"
                              />
                            </div>
                            <span className="text-purple-400 font-semibold w-12 text-right">
                              {individualProgress.toFixed(0)}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
