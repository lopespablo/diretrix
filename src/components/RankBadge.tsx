interface RankBadgeProps {
  level: 'bronze' | 'silver' | 'gold' | 'diamond' | 'legendary';
  size?: number;
  showGlow?: boolean;
}

const rankSVGs = {
  bronze: (size: number) => (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bronze-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#CD7F32', stopOpacity: 1 }} />
          <stop offset="50%" style={{ stopColor: '#B87333', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#8B4513', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      <path d="M50 5 L65 35 L95 35 L72 55 L82 85 L50 65 L18 85 L28 55 L5 35 L35 35 Z"
            fill="url(#bronze-gradient)"
            stroke="#8B4513"
            strokeWidth="2"/>
      <circle cx="50" cy="50" r="18" fill="#CD7F32" stroke="#8B4513" strokeWidth="2"/>
      <text x="50" y="58" fontSize="20" fontWeight="bold" fill="#FFF" textAnchor="middle">3</text>
    </svg>
  ),
  silver: (size: number) => (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="silver-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#E8E8E8', stopOpacity: 1 }} />
          <stop offset="50%" style={{ stopColor: '#C0C0C0', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#A8A8A8', stopOpacity: 1 }} />
        </linearGradient>
        <filter id="silver-glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <path d="M50 5 L65 35 L95 35 L72 55 L82 85 L50 65 L18 85 L28 55 L5 35 L35 35 Z"
            fill="url(#silver-gradient)"
            stroke="#A8A8A8"
            strokeWidth="2"
            filter="url(#silver-glow)"/>
      <circle cx="50" cy="50" r="18" fill="#C0C0C0" stroke="#A8A8A8" strokeWidth="2"/>
      <text x="50" y="58" fontSize="20" fontWeight="bold" fill="#333" textAnchor="middle">2</text>
    </svg>
  ),
  gold: (size: number) => (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#FFD700', stopOpacity: 1 }} />
          <stop offset="50%" style={{ stopColor: '#FFC700', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#DAA520', stopOpacity: 1 }} />
        </linearGradient>
        <filter id="gold-glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <path d="M50 5 L65 35 L95 35 L72 55 L82 85 L50 65 L18 85 L28 55 L5 35 L35 35 Z"
            fill="url(#gold-gradient)"
            stroke="#DAA520"
            strokeWidth="2"
            filter="url(#gold-glow)"/>
      <circle cx="50" cy="50" r="18" fill="#FFD700" stroke="#DAA520" strokeWidth="2"/>
      <text x="50" y="58" fontSize="20" fontWeight="bold" fill="#333" textAnchor="middle">1</text>
    </svg>
  ),
  diamond: (size: number) => (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="diamond-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#B9F2FF', stopOpacity: 1 }} />
          <stop offset="50%" style={{ stopColor: '#00D4FF', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#0099CC', stopOpacity: 1 }} />
        </linearGradient>
        <filter id="diamond-glow">
          <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      <path d="M50 10 L70 30 L65 50 L70 70 L50 90 L30 70 L35 50 L30 30 Z"
            fill="url(#diamond-gradient)"
            stroke="#0099CC"
            strokeWidth="2"
            filter="url(#diamond-glow)"/>
      <path d="M50 25 L60 40 L50 65 L40 40 Z"
            fill="#FFF"
            opacity="0.5"/>
    </svg>
  ),
  legendary: (size: number) => (
    <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="legendary-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#FF00FF', stopOpacity: 1 }} />
          <stop offset="50%" style={{ stopColor: '#9D00FF', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#6600CC', stopOpacity: 1 }} />
        </linearGradient>
        <filter id="legendary-glow">
          <feGaussianBlur stdDeviation="5" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <animateTransform
          attributeName="transform"
          type="rotate"
          from="0 50 50"
          to="360 50 50"
          dur="10s"
          repeatCount="indefinite"/>
      </defs>
      <path d="M50 5 L60 25 L80 25 L85 45 L95 55 L85 65 L80 85 L60 85 L50 95 L40 85 L20 85 L15 65 L5 55 L15 45 L20 25 L40 25 Z"
            fill="url(#legendary-gradient)"
            stroke="#6600CC"
            strokeWidth="2"
            filter="url(#legendary-glow)"/>
      <circle cx="50" cy="50" r="20" fill="#9D00FF" opacity="0.5"/>
      <path d="M50 35 L55 45 L50 55 L45 45 Z" fill="#FFD700"/>
    </svg>
  ),
};

export default function RankBadge({ level, size = 80, showGlow = true }: RankBadgeProps) {
  return (
    <div className={`inline-block ${showGlow ? 'animate-pulse' : ''}`}>
      {rankSVGs[level](size)}
    </div>
  );
}
