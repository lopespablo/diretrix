import { useState, useEffect } from 'react';
import { Trophy, X, Calendar, Gift, Zap } from 'lucide-react';
import { Gincana } from '../types';

interface GincanaNotificationProps {
  gincana: Gincana;
  onClose: () => void;
  onViewDetails: () => void;
}

export default function GincanaNotification({ gincana, onClose, onViewDetails }: GincanaNotificationProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [playSound] = useState(true);

  useEffect(() => {
    setTimeout(() => setIsVisible(true), 100);

    if (playSound) {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSt+zPLTgjMGHm7A7+OZSA0PVqzn77BdGAg+mNvyyHInByx6yvLZgy8GGGq77uSVRA4RXLPq7qxYFQlEnuHyu24gBSp9zPLTgjEGHWu87+OaSg0PVqzn77JeGgg+mNvyyHUnBSx6yvLZhS8GGWu87+SWRg4QXLPq7KxZFQlEnuHyu24gBSp9zPLTgjEGHWu87+OaSg0PVqzn77JeGgg+mNvyyHUnBSx6yvLZhS8GGWu87+SWRg4QXLPq7KxZFQlEnuHyu24gBSp9zPLTgjEGHWu87+OaSg0PVqzn77JeGgg+mNvyyHUnBSx6yvLZhS8GGWu87+SWRg4QXLPq7KxZFQlEnuHyu24gBSp9zPLTgjEGHWu87+OaSg0PVqzn77JeGgg+mNvyyHUnBSx6yvLZhS8GGWu87+SWRg4QXLPq7KxZFQlEnuHyu24gBSp9zPLTgjEGHWu87+OaSg0PVqzn77JeGgg+mNvyyHUnBSx6yvLZhS8GGWu87+SWRg4QXLPq7KxZFQlE');
      audio.volume = 0.3;
      audio.play().catch(() => {});
    }
  }, [playSound]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  return (
    <div
      className={`fixed top-24 right-4 z-50 transition-all duration-500 transform ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <div className="relative w-96 bg-gradient-to-br from-blue-900 via-blue-800 to-cyan-900 rounded-2xl shadow-2xl border-2 border-cyan-400 overflow-hidden animate-pulse-glow">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(6,182,212,0.3),transparent)] pointer-events-none"></div>

        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-shimmer"></div>

        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1 rounded-full bg-black/30 hover:bg-black/50 transition-colors z-10"
        >
          <X className="w-4 h-4 text-white" />
        </button>

        <div className="relative p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-cyan-400 rounded-full blur-md animate-pulse"></div>
              <div className="relative w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white animate-bounce" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <Zap className="w-4 h-4 text-yellow-400 animate-pulse" />
                <h3 className="text-lg font-bold text-cyan-300">Nova Gincana Ativada!</h3>
              </div>
              <p className="text-xs text-cyan-200/80">Participe e concorra a prêmios</p>
            </div>
          </div>

          <div className="space-y-3 mb-4">
            <div className="bg-black/30 rounded-lg p-3 backdrop-blur-sm border border-cyan-500/30">
              <div className="flex items-center space-x-2 mb-1">
                <Trophy className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-cyan-300 font-semibold">Nome</span>
              </div>
              <p className="text-white font-bold text-lg">{gincana.name}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-black/30 rounded-lg p-3 backdrop-blur-sm border border-cyan-500/30">
                <div className="flex items-center space-x-2 mb-1">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-cyan-300 font-semibold">Período</span>
                </div>
                <p className="text-white font-bold">
                  {formatDate(gincana.start_date)} → {formatDate(gincana.end_date)}
                </p>
              </div>

              <div className="bg-black/30 rounded-lg p-3 backdrop-blur-sm border border-cyan-500/30">
                <div className="flex items-center space-x-2 mb-1">
                  <Gift className="w-4 h-4 text-yellow-400" />
                  <span className="text-xs text-cyan-300 font-semibold">Premiação</span>
                </div>
                <p className="text-yellow-300 font-bold">{gincana.prize}</p>
              </div>
            </div>

            {gincana.description && (
              <div className="bg-black/30 rounded-lg p-3 backdrop-blur-sm border border-cyan-500/30">
                <p className="text-sm text-cyan-100">{gincana.description}</p>
              </div>
            )}
          </div>

          <button
            onClick={onViewDetails}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/50 hover:shadow-cyan-500/70 hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
          >
            <span>Ver Detalhes e Progresso</span>
            <Zap className="w-4 h-4" />
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 animate-pulse"></div>
      </div>

      <style>{`
        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(6, 182, 212, 0.5), 0 0 40px rgba(6, 182, 212, 0.3);
          }
          50% {
            box-shadow: 0 0 30px rgba(6, 182, 212, 0.7), 0 0 60px rgba(6, 182, 212, 0.5);
          }
        }

        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }

        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }

        .animate-shimmer {
          animation: shimmer 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
