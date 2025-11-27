import { useState, useEffect } from 'react';
import { TrendingUp, Target, Calendar, Zap, Trophy, AlertCircle, CheckCircle } from 'lucide-react';

export default function Projection() {
  const [currentDate] = useState(new Date());

  const salesData = {
    metaTotal: 50000,
    valorVendido: 32500,
    inicioCiclo: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
    fimCiclo: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0),
  };

  const diasPassados = Math.ceil((currentDate.getTime() - salesData.inicioCiclo.getTime()) / (1000 * 60 * 60 * 24));
  const diasRestantes = Math.ceil((salesData.fimCiclo.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
  const diasTotais = diasPassados + diasRestantes;

  const faltaBater = salesData.metaTotal - salesData.valorVendido;
  const percentualAtingido = (salesData.valorVendido / salesData.metaTotal) * 100;
  const mediaAtual = salesData.valorVendido / diasPassados;
  const projecaoFechamento = mediaAtual * diasTotais;
  const mediaNecessaria = faltaBater / diasRestantes;

  const getMotivationalMessage = () => {
    if (percentualAtingido >= 100) {
      return {
        text: '🎉 Parabéns! Você já bateu sua meta! Continue vendendo para superar seus limites!',
        color: 'from-green-500 to-emerald-600',
        icon: Trophy,
      };
    } else if (percentualAtingido >= 80) {
      return {
        text: '🚀 Você está no ritmo certo! Mantenha o foco e a meta é sua!',
        color: 'from-cyan-500 to-blue-600',
        icon: CheckCircle,
      };
    } else if (percentualAtingido >= 50) {
      return {
        text: '⚡ Acelera! Você tem potencial para virar esse jogo! Ainda dá tempo!',
        color: 'from-yellow-500 to-orange-600',
        icon: Zap,
      };
    } else {
      return {
        text: '💪 Hora de focar 100%! Cada venda conta para você bater essa meta!',
        color: 'from-red-500 to-pink-600',
        icon: AlertCircle,
      };
    }
  };

  const message = getMotivationalMessage();
  const MessageIcon = message.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900 pt-20 px-4 sm:px-6 lg:px-8 pb-32">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <TrendingUp className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white">Projeção de Meta</h1>
            <p className="text-sm sm:text-base text-gray-400">Acompanhe seu progresso em tempo real</p>
          </div>
        </div>

        <div className={`mb-8 bg-gradient-to-r ${message.color} rounded-2xl p-6 sm:p-8 shadow-xl border-2 border-white/20 animate-pulse-slow`}>
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
              <MessageIcon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Mensagem do Dia</h3>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed">{message.text}</p>
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-8">
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-cyan-500/30 p-6 backdrop-blur-sm hover:border-cyan-500/50 transition-all">
            <div className="flex items-center space-x-3 mb-4">
              <Target className="w-6 h-6 text-cyan-400" />
              <h3 className="text-lg font-bold text-white">Meta Total</h3>
            </div>
            <p className="text-3xl sm:text-4xl font-bold text-cyan-400">
              R$ {salesData.metaTotal.toLocaleString('pt-BR')}
            </p>
          </div>

          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-green-500/30 p-6 backdrop-blur-sm hover:border-green-500/50 transition-all">
            <div className="flex items-center space-x-3 mb-4">
              <CheckCircle className="w-6 h-6 text-green-400" />
              <h3 className="text-lg font-bold text-white">Valor Vendido</h3>
            </div>
            <p className="text-3xl sm:text-4xl font-bold text-green-400">
              R$ {salesData.valorVendido.toLocaleString('pt-BR')}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              {percentualAtingido.toFixed(1)}% da meta
            </p>
          </div>

          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-yellow-500/30 p-6 backdrop-blur-sm hover:border-yellow-500/50 transition-all">
            <div className="flex items-center space-x-3 mb-4">
              <AlertCircle className="w-6 h-6 text-yellow-400" />
              <h3 className="text-lg font-bold text-white">Falta Bater</h3>
            </div>
            <p className="text-3xl sm:text-4xl font-bold text-yellow-400">
              R$ {Math.max(0, faltaBater).toLocaleString('pt-BR')}
            </p>
            <p className="text-sm text-gray-400 mt-2">
              R$ {mediaNecessaria.toFixed(0)}/dia necessários
            </p>
          </div>

          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-purple-500/30 p-6 backdrop-blur-sm hover:border-purple-500/50 transition-all">
            <div className="flex items-center space-x-3 mb-4">
              <Calendar className="w-6 h-6 text-purple-400" />
              <h3 className="text-lg font-bold text-white">Dias Restantes</h3>
            </div>
            <p className="text-3xl sm:text-4xl font-bold text-purple-400">
              {diasRestantes} dias
            </p>
            <p className="text-sm text-gray-400 mt-2">
              de {diasTotais} dias do ciclo
            </p>
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-cyan-500/30 p-6 sm:p-8 backdrop-blur-sm mb-8">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
            <TrendingUp className="w-6 h-6 text-cyan-400" />
            <span>Progresso da Meta</span>
          </h3>

          <div className="relative h-12 sm:h-16 bg-gray-700/50 rounded-full overflow-hidden mb-6">
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all duration-1000 ease-out"
              style={{
                width: `${Math.min(percentualAtingido, 100)}%`,
                boxShadow: '0 0 30px rgba(6, 182, 212, 0.6)',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent"></div>
              <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent"></div>
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white text-lg sm:text-2xl font-bold drop-shadow-lg z-10">
                {percentualAtingido.toFixed(1)}%
              </span>
            </div>

            {percentualAtingido < 100 && (
              <div
                className="absolute top-0 h-full w-1 bg-white/50"
                style={{ left: '100%', transform: 'translateX(-0.5px)' }}
              >
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full"></div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-black/30 rounded-xl p-4 text-center">
              <p className="text-xs sm:text-sm text-gray-400 mb-1">Média Atual/Dia</p>
              <p className="text-xl sm:text-2xl font-bold text-cyan-400">
                R$ {mediaAtual.toFixed(0)}
              </p>
            </div>

            <div className="bg-black/30 rounded-xl p-4 text-center">
              <p className="text-xs sm:text-sm text-gray-400 mb-1">Projeção Final</p>
              <p className={`text-xl sm:text-2xl font-bold ${projecaoFechamento >= salesData.metaTotal ? 'text-green-400' : 'text-yellow-400'}`}>
                R$ {projecaoFechamento.toFixed(0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-900/50 to-cyan-900/50 rounded-2xl border border-cyan-400/50 p-6 sm:p-8 backdrop-blur-sm">
          <h3 className="text-lg sm:text-xl font-bold text-white mb-4">📊 Análise de Desempenho</h3>

          {projecaoFechamento >= salesData.metaTotal ? (
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-1" />
                <p className="text-sm sm:text-base text-gray-300">
                  <strong className="text-green-400">Excelente ritmo!</strong> Mantendo sua média atual de R$ {mediaAtual.toFixed(0)}/dia, você deve fechar em <strong>R$ {projecaoFechamento.toFixed(0)}</strong>, batendo a meta com folga!
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <Trophy className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
                <p className="text-sm sm:text-base text-gray-300">
                  Você está superando a média necessária! Continue assim e ultrapasse seus objetivos!
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
                <p className="text-sm sm:text-base text-gray-300">
                  Com sua média atual de R$ {mediaAtual.toFixed(0)}/dia, você deve fechar em <strong>R$ {projecaoFechamento.toFixed(0)}</strong>.
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <Zap className="w-5 h-5 text-orange-400 flex-shrink-0 mt-1" />
                <p className="text-sm sm:text-base text-gray-300">
                  <strong className="text-orange-400">Atenção!</strong> Para bater a meta, você precisa vender <strong>R$ {mediaNecessaria.toFixed(0)}/dia</strong> nos próximos {diasRestantes} dias.
                </p>
              </div>
              <div className="flex items-start space-x-3">
                <TrendingUp className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-1" />
                <p className="text-sm sm:text-base text-gray-300">
                  Isso significa aumentar sua média em <strong className="text-cyan-400">R$ {(mediaNecessaria - mediaAtual).toFixed(0)}/dia</strong>. Você consegue!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes pulse-slow {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.95;
          }
        }

        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
