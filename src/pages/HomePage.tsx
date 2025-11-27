import { TrendingUp, Users, GraduationCap, Trophy, Zap, ArrowRight } from 'lucide-react';
import PricingCalculator from '../components/PricingCalculator';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const benefits = [
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Acompanhe em Tempo Real',
      description: 'Veja o desempenho da equipe com dashboards dinâmicos e atualizados',
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: 'Gestão Completa',
      description: 'Gerencie metas, quotas e performance de cada vendedor',
    },
    {
      icon: <GraduationCap className="w-8 h-8" />,
      title: 'Treinamento Integrado',
      description: 'Capacite sua equipe com vídeos e módulos de aprendizado',
    },
    {
      icon: <Trophy className="w-8 h-8" />,
      title: 'Gamificação Total',
      description: 'Rankings, gincanas e recompensas para motivar vendas',
    },
  ];

  return (
    <div className="min-h-screen pt-20">
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 py-20">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-cyan-500/20 border border-cyan-500/50 rounded-full mb-8 animate-pulse">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-cyan-400 text-sm font-semibold">Sistema de Gestão de Vendas</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent leading-tight">
            Treine, Gerencie e Faça<br />Sua Equipe Vender Mais
          </h1>

          <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto">
            Gestão de vendas, gincanas, ranking e treinamento – tudo em um só painel.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-16">
            <button
              onClick={() => onNavigate('seller-demo')}
              className="group px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 hover:scale-105 transition-all duration-300 flex items-center space-x-2"
            >
              <span>Ver Painel do Vendedor</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onNavigate('owner-demo')}
              className="group px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold shadow-lg shadow-purple-500/50 hover:shadow-purple-500/70 hover:scale-105 transition-all duration-300 flex items-center space-x-2"
            >
              <span>Ver Painel do Dono</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => onNavigate('training')}
              className="group px-8 py-4 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-xl font-semibold hover:bg-white/20 hover:scale-105 transition-all duration-300 flex items-center space-x-2"
            >
              <span>Explorar Treinamento</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="group p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl border border-cyan-500/20 hover:border-cyan-500/50 transition-all duration-300 hover:scale-105"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 text-white group-hover:scale-110 transition-transform">
                  {benefit.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{benefit.title}</h3>
                <p className="text-gray-400">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PricingCalculator />

      <section className="py-20 bg-gradient-to-r from-blue-900 to-blue-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Pronto para Transformar Suas Vendas?
            </h2>
            <p className="text-lg sm:text-xl text-blue-100 mb-8">
              Junte-se a centenas de lojas que já aumentaram suas vendas com o L.O.P.E.S
            </p>
          </div>

          <div className="mb-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 sm:p-12 border border-white/20">
              <p className="text-center text-blue-100 text-sm sm:text-base mb-8 font-semibold">
                Empresas que confiam no L.O.P.E.S
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 sm:gap-8 items-center justify-items-center">
                <div className="flex items-center justify-center w-full h-20 sm:h-24 p-4 bg-white rounded-xl shadow-lg hover:scale-110 transition-transform duration-300">
                  <div className="text-center">
                    <div className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">BOARD</div>
                    <div className="text-[10px] sm:text-xs font-bold text-gray-600 tracking-widest -mt-0.5">SESSION</div>
                  </div>
                </div>

                <div className="flex items-center justify-center w-full h-20 sm:h-24 p-4 bg-gradient-to-br from-red-600 to-red-700 rounded-xl shadow-lg hover:scale-110 transition-transform duration-300">
                  <div className="text-center relative">
                    <div className="text-2xl sm:text-3xl font-black text-white tracking-wider">CWQS</div>
                    <div className="absolute -bottom-1 left-0 right-0 h-1 bg-white rounded-full"></div>
                  </div>
                </div>

                <div className="flex items-center justify-center w-full h-20 sm:h-24 p-3 bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl shadow-lg hover:scale-110 transition-transform duration-300 border-2 border-blue-500">
                  <div className="text-center">
                    <div className="text-3xl sm:text-4xl font-black text-white tracking-wider">555</div>
                    <div className="text-[9px] sm:text-xs font-semibold text-blue-400 tracking-[0.2em] -mt-1">CINCO CINCO RJ</div>
                  </div>
                </div>

                <div className="flex items-center justify-center w-full h-20 sm:h-24 p-3 bg-gradient-to-br from-red-600 via-black to-red-900 rounded-xl shadow-lg hover:scale-110 transition-transform duration-300 border-2 border-red-500">
                  <div className="text-center">
                    <div className="text-xs sm:text-sm font-bold text-white tracking-wider">ESPAÇO</div>
                    <div className="text-[10px] sm:text-xs font-black text-red-400 tracking-widest leading-tight">RUBRO<br/>NEGRO</div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center w-full h-20 sm:h-24 p-3 bg-gradient-to-b from-red-800 via-white to-green-800 rounded-xl shadow-lg hover:scale-110 transition-transform duration-300 col-span-2 sm:col-span-1 border-2 border-red-900">
                  <div className="bg-white/95 rounded-full px-3 py-1.5 shadow-inner">
                    <div className="text-xl sm:text-2xl font-black text-red-900 tracking-tight">FFC</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={() => onNavigate('contact')}
              className="px-8 sm:px-10 py-3 sm:py-4 bg-white text-blue-900 rounded-xl font-bold text-base sm:text-lg shadow-2xl hover:scale-105 transition-all duration-300"
            >
              Falar com Especialista
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
