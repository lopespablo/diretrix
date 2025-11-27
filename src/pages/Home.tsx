import { TrendingUp, Users, Award, ArrowRight, Sparkles, Target, Zap } from 'lucide-react';

interface HomeProps {
  onNavigate: (page: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  return (
    <div className="min-h-screen bg-white">
      <section className="relative pt-24 md:pt-32 pb-12 md:pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50 via-white to-white"></div>
        <div className="absolute top-20 left-10 w-48 md:w-72 h-48 md:h-72 bg-blue-100 rounded-full blur-3xl opacity-30"></div>
        <div className="absolute bottom-20 right-10 w-64 md:w-96 h-64 md:h-96 bg-blue-50 rounded-full blur-3xl opacity-30"></div>

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-3 md:px-4 py-2 bg-blue-50 border border-blue-200 rounded-full mb-4 md:mb-6">
            <Sparkles className="text-blue-600" size={18} />
            <span className="text-blue-600 font-medium text-sm md:text-base">Sistema de Gestão Inteligente</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold mb-4 md:mb-6 leading-tight px-2">
            <span className="text-gray-900">
              Transforme sua equipe
            </span>
            <br />
            <span className="text-blue-600">de vendas com L.O.P.E.S</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-600 mb-8 md:mb-10 max-w-3xl mx-auto leading-relaxed px-4">
            Gestão completa de vendas, treinamento de alta performance e gamificação
            para impulsionar seus resultados de forma exponencial
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center px-4">
            <button
              onClick={() => onNavigate('register')}
              className="w-full sm:w-auto group px-6 md:px-8 py-3 md:py-4 bg-blue-600 text-white rounded-xl font-semibold text-base md:text-lg shadow-lg hover:shadow-xl hover:bg-blue-700 transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <span>Quero Saber Mais</span>
              <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
            </button>

            <button
              onClick={() => onNavigate('login')}
              className="w-full sm:w-auto px-6 md:px-8 py-3 md:py-4 bg-white text-blue-600 rounded-xl font-semibold text-base md:text-lg border-2 border-blue-600 hover:bg-blue-50 transform hover:scale-105 transition-all duration-300"
            >
              Fazer Login
            </button>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 px-4 relative bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 px-2">
              Tudo que você precisa em{' '}
              <span className="text-blue-600">um só lugar</span>
            </h2>
            <p className="text-gray-600 text-base md:text-lg px-4">
              Ferramentas poderosas para elevar suas vendas ao próximo nível
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            <div className="group relative bg-white p-6 md:p-8 rounded-2xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-600 rounded-xl flex items-center justify-center mb-4 md:mb-6 shadow-lg">
                <TrendingUp className="text-white" size={28} />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 md:mb-4">Gestão de Vendas</h3>
              <p className="text-gray-600 leading-relaxed text-sm md:text-base mb-4">
                Acompanhe métricas em tempo real, defina cotas e monitore o desempenho
                individual e da equipe com dashboards intuitivos
              </p>
              <ul className="space-y-2">
                {['Métricas em tempo real', 'Cotas personalizadas', 'Relatórios detalhados'].map((item, i) => (
                  <li key={i} className="flex items-center space-x-2 text-blue-600 text-sm md:text-base">
                    <Zap size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="group relative bg-white p-6 md:p-8 rounded-2xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-600 rounded-xl flex items-center justify-center mb-4 md:mb-6 shadow-lg">
                <Users className="text-white" size={28} />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 md:mb-4">Treinamento de Vendedores</h3>
              <p className="text-gray-600 leading-relaxed text-sm md:text-base mb-4">
                Módulos de treinamento profissionais com vídeos, PDFs e slides.
                Acompanhe o progresso e desenvolva sua equipe continuamente
              </p>
              <ul className="space-y-2">
                {['Conteúdo exclusivo', 'Progresso rastreável', 'Certificados'].map((item, i) => (
                  <li key={i} className="flex items-center space-x-2 text-blue-600 text-sm md:text-base">
                    <Zap size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="group relative bg-white p-6 md:p-8 rounded-2xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105">
              <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-600 rounded-xl flex items-center justify-center mb-4 md:mb-6 shadow-lg">
                <Award className="text-white" size={28} />
              </div>
              <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 md:mb-4">Ranking e Gincanas</h3>
              <p className="text-gray-600 leading-relaxed text-sm md:text-base mb-4">
                Gamificação inteligente com rankings dinâmicos, desafios motivadores
                e recompensas para engajar sua equipe
              </p>
              <ul className="space-y-2">
                {['Rankings diários/semanais', 'Desafios customizados', 'Sistema de recompensas'].map((item, i) => (
                  <li key={i} className="flex items-center space-x-2 text-blue-600 text-sm md:text-base">
                    <Zap size={16} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 px-2">
              Veja o L.O.P.E.S em{' '}
              <span className="text-blue-600">ação</span>
            </h2>
            <p className="text-gray-600 text-base md:text-lg px-4">
              Dashboards intuitivos para vendedores e gestores
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 md:gap-8">
            <div
              onClick={() => onNavigate('seller-dashboard')}
              className="group cursor-pointer relative bg-white p-6 md:p-8 rounded-2xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105"
            >
              <div className="flex items-center space-x-3 mb-4 md:mb-6">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Target className="text-white" size={24} />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900">Dashboard do Vendedor</h3>
              </div>
              <p className="text-gray-600 mb-4 text-sm md:text-base">
                Acompanhe suas metas, vendas, ranking e progresso de treinamento em tempo real
              </p>
              <div className="flex items-center space-x-2 text-blue-600 group-hover:text-blue-700">
                <span className="font-medium text-sm md:text-base">Ver demonstração</span>
                <ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />
              </div>
            </div>

            <div
              onClick={() => onNavigate('owner-dashboard')}
              className="group cursor-pointer relative bg-white p-6 md:p-8 rounded-2xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105"
            >
              <div className="flex items-center space-x-3 mb-4 md:mb-6">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Award className="text-white" size={24} />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900">Dashboard do Dono</h3>
              </div>
              <p className="text-gray-600 mb-4 text-sm md:text-base">
                Gerencie toda a equipe, crie desafios, acompanhe vendas totais e clientes VIP
              </p>
              <div className="flex items-center space-x-2 text-blue-600 group-hover:text-blue-700">
                <span className="font-medium text-sm md:text-base">Ver demonstração</span>
                <ArrowRight className="group-hover:translate-x-1 transition-transform" size={18} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 px-4 bg-blue-600">
        <div className="max-w-4xl mx-auto text-center">
          <div className="rounded-2xl p-8 md:p-12">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 md:mb-6 px-2">
              Pronto para transformar suas vendas?
            </h2>
            <p className="text-lg md:text-xl text-blue-100 mb-6 md:mb-8 px-4">
              Junte-se a empresas que estão revolucionando suas vendas com L.O.P.E.S
            </p>
            <button
              onClick={() => onNavigate('register')}
              className="group px-8 md:px-10 py-4 md:py-5 bg-white text-blue-600 rounded-xl font-bold text-base md:text-lg shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex items-center space-x-2 mx-auto"
            >
              <span>Começar Agora</span>
              <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
