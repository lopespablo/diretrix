interface ChartProps {
  data: any[];
  height?: number;
}

export function LineChart({ data, height = 200 }: ChartProps) {
  const maxValue = Math.max(...data.map((d) => d.value));
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - (d.value / maxValue) * 80;
    return `${x},${y}`;
  });

  return (
    <div className="relative" style={{ height: `${height}px` }}>
      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polyline
          points={`0,100 ${points.join(' ')} 100,100`}
          fill="url(#areaGradient)"
        />
        <polyline
          points={points.join(' ')}
          fill="none"
          stroke="url(#lineGradient)"
          strokeWidth="0.5"
          className="transition-all duration-300"
        />
        {data.map((d, i) => {
          const x = (i / (data.length - 1)) * 100;
          const y = 100 - (d.value / maxValue) * 80;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="1"
              fill="#2563eb"
              className="hover:r-2 transition-all"
            />
          );
        })}
      </svg>
      <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-400 px-2">
        {data.map((d, i) => (
          <span key={i}>{d.label}</span>
        ))}
      </div>
    </div>
  );
}

export function PieChart({ data, height = 200 }: ChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let currentAngle = 0;

  const slices = data.map((d, i) => {
    const percentage = (d.value / total) * 100;
    const angle = (percentage / 100) * 360;
    const startAngle = currentAngle;
    currentAngle += angle;

    const x1 = 50 + 40 * Math.cos((startAngle * Math.PI) / 180);
    const y1 = 50 + 40 * Math.sin((startAngle * Math.PI) / 180);
    const x2 = 50 + 40 * Math.cos((currentAngle * Math.PI) / 180);
    const y2 = 50 + 40 * Math.sin((currentAngle * Math.PI) / 180);

    const largeArc = angle > 180 ? 1 : 0;

    const colors = ['#2563eb', '#1d4ed8', '#1e40af', '#3b82f6', '#60a5fa'];
    const color = colors[i % colors.length];

    return { d, percentage, path: `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`, color };
  });

  return (
    <div className="flex items-center justify-center gap-8">
      <div className="relative" style={{ width: `${height}px`, height: `${height}px` }}>
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          {slices.map((slice, i) => (
            <g key={i}>
              <path
                d={slice.path}
                fill={slice.color}
                className="hover:opacity-80 transition-all cursor-pointer"
                style={{ filter: 'drop-shadow(0 0 8px rgba(37, 99, 235, 0.3))' }}
              />
            </g>
          ))}
        </svg>
      </div>
      <div className="space-y-2">
        {slices.map((slice, i) => (
          <div key={i} className="flex items-center space-x-3">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: slice.color }}
            ></div>
            <span className="text-sm text-gray-300">
              {slice.d.label}: {slice.percentage.toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BarChart({ data, height = 200 }: ChartProps) {
  const maxValue = Math.max(...data.map((d) => d.value));

  return (
    <div className="relative" style={{ height: `${height}px` }}>
      <div className="flex items-end justify-around h-full pb-8">
        {data.map((d, i) => {
          const heightPercent = (d.value / maxValue) * 100;
          return (
            <div key={i} className="flex flex-col items-center flex-1 mx-1">
              <div className="text-xs text-blue-400 mb-2 font-semibold">
                {d.value.toLocaleString()}
              </div>
              <div
                className="w-full bg-gradient-to-t from-blue-600 to-blue-500 rounded-t-lg transition-all duration-500 hover:from-blue-500 hover:to-blue-400 cursor-pointer relative group"
                style={{ height: `${heightPercent}%`, minHeight: '4px' }}
              >
                <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity rounded-t-lg"></div>
              </div>
              <div className="text-xs text-gray-400 mt-2 text-center">{d.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ProgressBarProps {
  current: number;
  target: number;
  label?: string;
  color?: string;
}

export function ProgressBar({ current, target, label, color = 'cyan' }: ProgressBarProps) {
  const percentage = Math.min((current / target) * 100, 100);
  const colors = {
    cyan: 'from-blue-600 to-blue-500',
    green: 'from-green-500 to-emerald-600',
    purple: 'from-purple-500 to-pink-600',
    orange: 'from-orange-500 to-red-600',
    blue: 'from-blue-600 to-blue-500',
  };

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">{label}</span>
          <span className="text-white font-semibold">
            {current.toLocaleString()} / {target.toLocaleString()}
          </span>
        </div>
      )}
      <div className="h-3 bg-slate-700/50 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${colors[color as keyof typeof colors]} transition-all duration-500 relative`}
          style={{ width: `${percentage}%` }}
        >
          <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>
        </div>
      </div>
      <div className="text-right text-xs text-gray-400">{percentage.toFixed(1)}%</div>
    </div>
  );
}
