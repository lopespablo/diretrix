import { Shield } from 'lucide-react';

interface TechBadgeProps {
  level: 'bronze' | 'silver' | 'gold' | 'diamond';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export default function TechBadge({ level, size = 'md', animated = true }: TechBadgeProps) {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const configs = {
    bronze: {
      gradient: 'from-orange-800 via-orange-600 to-orange-900',
      glow: 'rgba(180, 83, 9, 0.5)',
      shadow: 'shadow-orange-500/50',
      borderColor: 'border-orange-400',
      text: 'Bronze',
      metallic: 'from-orange-700 to-orange-900',
    },
    silver: {
      gradient: 'from-gray-300 via-gray-100 to-gray-400',
      glow: 'rgba(156, 163, 175, 0.6)',
      shadow: 'shadow-gray-400/50',
      borderColor: 'border-gray-300',
      text: 'Prata',
      metallic: 'from-gray-200 to-gray-500',
    },
    gold: {
      gradient: 'from-yellow-400 via-yellow-300 to-yellow-600',
      glow: 'rgba(234, 179, 8, 0.7)',
      shadow: 'shadow-yellow-400/50',
      borderColor: 'border-yellow-300',
      text: 'Ouro',
      metallic: 'from-yellow-300 to-yellow-700',
    },
    diamond: {
      gradient: 'from-cyan-300 via-blue-200 to-purple-300',
      glow: 'rgba(6, 182, 212, 0.8)',
      shadow: 'shadow-cyan-400/60',
      borderColor: 'border-cyan-300',
      text: 'Diamante',
      metallic: 'from-cyan-200 via-blue-100 to-purple-200',
    },
  };

  const config = configs[level];

  return (
    <div className="relative group">
      {animated && (
        <div
          className={`absolute inset-0 rounded-full blur-xl opacity-60 group-hover:opacity-100 transition-opacity duration-300`}
          style={{ backgroundColor: config.glow }}
        ></div>
      )}

      <div
        className={`relative ${sizeClasses[size]} bg-gradient-to-br ${config.gradient} rounded-full flex items-center justify-center border-2 ${config.borderColor} ${config.shadow} shadow-lg ${
          animated ? 'group-hover:scale-110' : ''
        } transition-transform duration-300`}
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/30 to-transparent opacity-50"></div>

        <div
          className={`absolute inset-2 rounded-full bg-gradient-to-br ${config.metallic} opacity-80`}
        ></div>

        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.4),transparent_50%)]"></div>

        <Shield className={`${iconSizes[size]} relative z-10 text-white drop-shadow-lg`} strokeWidth={2} />

        {animated && level === 'diamond' && (
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer-badge"></div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes shimmer-badge {
          0% {
            transform: translateX(-100%) rotate(45deg);
          }
          100% {
            transform: translateX(200%) rotate(45deg);
          }
        }

        .animate-shimmer-badge {
          animation: shimmer-badge 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
