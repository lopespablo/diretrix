import { useEffect, useState } from 'react';
import { X, DollarSign, TrendingUp, Zap } from 'lucide-react';
import { formatCurrencyFull, formatPercentage } from '../lib/formatters';

interface CommissionToastProps {
  isVisible: boolean;
  onClose: () => void;
  saleValue: number;
  commissionPct: number;
  commissionValue: number;
  totalCycleCommission: number;
  metaPercent: number;
  messageType: 'normal' | 'meta' | 'supermeta';
  onViewCommission: () => void;
  soundEnabled?: boolean;
  animationsEnabled?: boolean;
}

export default function CommissionToast({
  isVisible,
  onClose,
  saleValue,
  commissionPct,
  commissionValue,
  totalCycleCommission,
  metaPercent,
  messageType,
  onViewCommission,
  soundEnabled = true,
  animationsEnabled = true,
}: CommissionToastProps) {
  const [animatedValue, setAnimatedValue] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShow(true);

      if (soundEnabled && 'vibrate' in navigator) {
        navigator.vibrate(100);
      }

      if (animationsEnabled) {
        animateCounter();
      } else {
        setAnimatedValue(commissionValue);
      }

      const autoCloseTimer = setTimeout(() => {
        handleClose();
      }, 5000);

      return () => clearTimeout(autoCloseTimer);
    }
  }, [isVisible]);

  const animateCounter = () => {
    const duration = 600;
    const steps = 30;
    const increment = commissionValue / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(current + increment, commissionValue);
      setAnimatedValue(current);

      if (step >= steps) {
        clearInterval(timer);
        setAnimatedValue(commissionValue);
      }
    }, duration / steps);
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  if (!isVisible && !show) return null;

  const titles = {
    normal: 'Venda registrada!',
    meta: '🔥 Meta alcançada!',
    supermeta: '🚀 Supermeta batida!',
  };

  const motivational = [
    '🔥 Mantenha o ritmo!',
    '💸 Caixa rodando!',
    '👑 Hoje tá valendo!',
    '👏 Transforme em hábito!',
    '💪 Imparável!',
    '⚡ Energia de campeão!',
    '🎯 No alvo!',
  ];

  const randomMotivational = motivational[Math.floor(Math.random() * motivational.length)];

  const gradientClass = {
    normal: 'from-yellow-400 via-amber-500 to-orange-500',
    meta: 'from-cyan-400 via-blue-500 to-indigo-600',
    supermeta: 'from-green-400 via-emerald-500 to-teal-600',
  };

  const bgGradient = {
    normal: 'from-amber-500/20 to-orange-500/20',
    meta: 'from-blue-500/20 to-indigo-600/20',
    supermeta: 'from-emerald-500/20 to-teal-600/20',
  };

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-[9999] w-[92%] max-w-md transition-all duration-300 ${
        show ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-4 scale-95'
      }`}
      style={{ pointerEvents: show ? 'auto' : 'none' }}
    >
      <div
        className={`relative bg-gradient-to-br ${bgGradient[messageType]} backdrop-blur-xl border-2 border-white/20 rounded-2xl shadow-2xl overflow-hidden`}
      >
        {animationsEnabled && (
          <div
            className={`absolute inset-0 bg-gradient-to-r ${gradientClass[messageType]} opacity-30 animate-pulse`}
            style={{
              animation: 'sweep 0.8s ease-in-out',
            }}
          />
        )}

        <div className="relative p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 bg-gradient-to-br ${gradientClass[messageType]} rounded-xl flex items-center justify-center shadow-lg`}>
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{titles[messageType]}</h3>
                <p className="text-xs text-white/80">{randomMotivational}</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          <div className="bg-black/30 rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white/70">Comissão desta venda:</span>
              <span className="text-xs text-white/60">{formatPercentage(commissionPct)}</span>
            </div>
            <div className={`text-3xl font-bold bg-gradient-to-r ${gradientClass[messageType]} bg-clip-text text-transparent`}>
              {formatCurrencyFull(animatedValue)}
            </div>
            <div className="text-xs text-white/60 mt-1">
              Venda: {formatCurrencyFull(saleValue)}
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-white/70" />
              <span className="text-sm text-white/70">Total do ciclo:</span>
            </div>
            <span className="text-sm font-semibold text-white">{formatCurrencyFull(totalCycleCommission)}</span>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-xs text-white/60 mb-1">
              <span>Progresso da meta</span>
              <span>{metaPercent.toFixed(1)}%</span>
            </div>
            <div className="h-2 bg-black/30 rounded-full overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${gradientClass[messageType]} rounded-full transition-all duration-500`}
                style={{ width: `${Math.min(metaPercent, 100)}%` }}
              />
            </div>
          </div>

          <button
            onClick={() => {
              onViewCommission();
              handleClose();
            }}
            className={`w-full py-3 bg-gradient-to-r ${gradientClass[messageType]} text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all flex items-center justify-center gap-2`}
          >
            <Zap className="w-5 h-5" />
            Ver Comissão
          </button>
        </div>
      </div>
    </div>
  );
}
