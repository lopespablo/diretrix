import { useState } from 'react';
import { Users, Check, MessageCircle, Sparkles, TrendingUp } from 'lucide-react';

export default function PricingCalculator() {
  const [userCount, setUserCount] = useState(5);

  const basePrice = 99.99;

  const calculateDiscount = (users: number) => {
    if (users <= 5) return 0;
    if (users <= 10) return 5;
    if (users <= 20) return 10;
    if (users <= 40) return 15;
    if (users <= 60) return 20;
    return 25;
  };

  const calculatePrice = (users: number) => {
    const total = basePrice * users;
    const discount = calculateDiscount(users);
    const finalPrice = total * (1 - discount / 100);
    return {
      total,
      discount,
      finalPrice,
      perUser: finalPrice / users,
    };
  };

  const price = calculatePrice(userCount);

  const tiers = [
    { min: 1, max: 5, discount: 0, color: 'from-blue-500 to-cyan-500' },
    { min: 6, max: 10, discount: 5, color: 'from-cyan-500 to-teal-500' },
    { min: 11, max: 20, discount: 10, color: 'from-teal-500 to-green-500' },
    { min: 21, max: 40, discount: 15, color: 'from-green-500 to-emerald-500' },
    { min: 41, max: 60, discount: 20, color: 'from-emerald-500 to-lime-500' },
    { min: 61, max: 999, discount: 25, color: 'from-purple-500 to-pink-500' },
  ];

  const currentTier = tiers.find(t => userCount >= t.min && userCount <= t.max) || tiers[0];

  return (
    <section id="pricing" className="py-20 bg-gradient-to-br from-gray-900 via-blue-900/30 to-gray-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.1),transparent)]"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 px-4 py-2 bg-cyan-500/20 border border-cyan-500/50 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-cyan-400 text-sm font-semibold">Planos LOPPS</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
            Precificação Transparente
          </h2>
          <p className="text-xl text-gray-400 mb-4">
            R$ 99,99 por usuário/mês com descontos progressivos
          </p>
          <p className="text-sm text-cyan-400 flex items-center justify-center space-x-2">
            <TrendingUp className="w-4 h-4" />
            <span>Quanto mais usuários, maior o desconto!</span>
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-cyan-500/30 p-8 backdrop-blur-sm">
            <div className="flex items-center space-x-3 mb-6">
              <div className={`w-12 h-12 bg-gradient-to-br ${currentTier.color} rounded-xl flex items-center justify-center shadow-lg`}>
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Calculadora Interativa</h3>
                <p className="text-sm text-gray-400">Ajuste e veja o preço em tempo real</p>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-cyan-300 mb-3">
                Número de Usuários: <span className="text-white text-xl">{userCount}</span>
              </label>
              <input
                type="range"
                min="1"
                max="100"
                value={userCount}
                onChange={(e) => setUserCount(Number(e.target.value))}
                className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, rgb(6, 182, 212) 0%, rgb(6, 182, 212) ${userCount}%, rgb(55, 65, 81) ${userCount}%, rgb(55, 65, 81) 100%)`,
                }}
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>1</span>
                <span>25</span>
                <span>50</span>
                <span>75</span>
                <span>100+</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-black/30 rounded-xl border border-gray-700">
                <span className="text-gray-400">Preço Base</span>
                <span className="text-white font-bold">R$ {price.total.toFixed(2)}</span>
              </div>

              {price.discount > 0 && (
                <div className="flex justify-between items-center p-4 bg-green-500/10 rounded-xl border border-green-500/30">
                  <span className="text-green-400">Desconto ({price.discount}%)</span>
                  <span className="text-green-400 font-bold">- R$ {(price.total - price.finalPrice).toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-xl border-2 border-cyan-400">
                <span className="text-cyan-300 font-semibold">Preço Final / mês</span>
                <span className="text-2xl text-white font-bold">R$ {price.finalPrice.toFixed(2)}</span>
              </div>

              <div className="flex justify-between items-center p-4 bg-black/30 rounded-xl border border-gray-700">
                <span className="text-gray-400 text-sm">Por usuário/mês</span>
                <span className="text-cyan-400 font-semibold">R$ {price.perUser.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-cyan-500/30 p-8 backdrop-blur-sm">
            <h3 className="text-xl font-bold text-white mb-6">Tabela de Descontos Progressivos</h3>

            <div className="space-y-3">
              {tiers.map((tier, index) => {
                const isActive = userCount >= tier.min && userCount <= tier.max;
                const minPrice = calculatePrice(tier.min);
                const maxPrice = tier.max < 999 ? calculatePrice(tier.max) : null;

                return (
                  <div
                    key={index}
                    className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-400 scale-105'
                        : 'bg-black/20 border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 bg-gradient-to-br ${tier.color} rounded-lg flex items-center justify-center`}>
                          <Users className="w-4 h-4 text-white" />
                        </div>
                        <span className={`font-bold ${isActive ? 'text-cyan-300' : 'text-gray-400'}`}>
                          {tier.min} – {tier.max < 999 ? tier.max : '100+'} usuários
                        </span>
                      </div>
                      {tier.discount > 0 ? (
                        <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-bold rounded-full border border-green-500/30">
                          {tier.discount}% OFF
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-gray-700 text-gray-400 text-xs font-bold rounded-full">
                          Sem desconto
                        </span>
                      )}
                    </div>
                    <div className="text-sm">
                      <span className={isActive ? 'text-white' : 'text-gray-500'}>
                        {maxPrice
                          ? `R$ ${minPrice.finalPrice.toFixed(2)} – R$ ${maxPrice.finalPrice.toFixed(2)}`
                          : 'Negociação personalizada'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-2xl border border-cyan-500/30 p-8 backdrop-blur-sm">
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {[
              'Dashboard completo para donos e vendedores',
              'Ranking e gamificação com escudos',
              'Criação de gincanas ilimitadas',
              'Módulos de treinamento interativo',
              'Cadastro de clientes VIP',
              'Gestão de pedidos',
              'Gráficos interativos em tempo real',
              'Notificações animadas',
              'Suporte prioritário',
            ].map((feature, index) => (
              <div key={index} className="flex items-start space-x-3">
                <Check className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span className="text-gray-300 text-sm">{feature}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <button className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 hover:scale-105 transition-all duration-300 flex items-center space-x-2">
              <span>Contratar Agora</span>
              <Sparkles className="w-5 h-5" />
            </button>

            <button className="px-8 py-4 bg-white/10 backdrop-blur-sm text-white border-2 border-white/30 rounded-xl font-semibold hover:bg-white/20 hover:scale-105 transition-all duration-300 flex items-center space-x-2">
              <MessageCircle className="w-5 h-5" />
              <span>Falar com Suporte</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, rgb(6, 182, 212), rgb(59, 130, 246));
          cursor: pointer;
          border-radius: 50%;
          box-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
        }

        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          background: linear-gradient(135deg, rgb(6, 182, 212), rgb(59, 130, 246));
          cursor: pointer;
          border-radius: 50%;
          box-shadow: 0 0 10px rgba(6, 182, 212, 0.5);
          border: none;
        }
      `}</style>
    </section>
  );
}
