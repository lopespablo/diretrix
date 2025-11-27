import { useState } from 'react';
import { TrendingUp, Target, Award, BarChart3 } from 'lucide-react';

interface ChartData {
  label: string;
  value: number;
  target?: number;
  color: string;
}

interface InteractiveChartsProps {
  salesData: ChartData[];
  conversionData: { converted: number; total: number };
  quotaData: { current: number; target: number };
  performanceMetrics: {
    pa: number;
    va: number;
    quotaPercent: number;
    conversionRate: number;
    vdQuota: number;
  };
}

export default function InteractiveCharts({ salesData, conversionData, quotaData, performanceMetrics }: InteractiveChartsProps) {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [hoveredMetric, setHoveredMetric] = useState<string | null>(null);

  const maxValue = Math.max(...salesData.map(d => Math.max(d.value, d.target || 0)));

  const radarMetrics = [
    { label: 'PA', value: performanceMetrics.pa, max: 100, angle: 0 },
    { label: 'VA', value: performanceMetrics.va, max: 100, angle: 72 },
    { label: '%Cota', value: performanceMetrics.quotaPercent, max: 100, angle: 144 },
    { label: 'VD Cota', value: performanceMetrics.vdQuota, max: 100, angle: 216 },
    { label: 'Conv%', value: performanceMetrics.conversionRate, max: 100, angle: 288 },
  ];

  const getRadarPoint = (value: number, max: number, angle: number, radius: number) => {
    const normalizedValue = (value / max) * radius;
    const angleRad = (angle - 90) * (Math.PI / 180);
    const x = 100 + normalizedValue * Math.cos(angleRad);
    const y = 100 + normalizedValue * Math.sin(angleRad);
    return { x, y };
  };

  const radarPoints = radarMetrics.map(m => getRadarPoint(m.value, m.max, m.angle, 80));
  const radarPath = radarPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x},${p.y}`).join(' ') + ' Z';

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-cyan-500/30 p-6 backdrop-blur-sm hover:border-cyan-500/50 transition-all">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Vendas vs Atendimentos</h3>
            <p className="text-xs text-gray-400">Passe o mouse para detalhes</p>
          </div>
        </div>

        <div className="space-y-4">
          {salesData.map((item, index) => {
            const valuePercent = (item.value / maxValue) * 100;
            const targetPercent = item.target ? (item.target / maxValue) * 100 : 0;
            const isHovered = hoveredBar === index;

            return (
              <div
                key={index}
                className="relative"
                onMouseEnter={() => setHoveredBar(index)}
                onMouseLeave={() => setHoveredBar(null)}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className={`text-sm font-semibold transition-colors ${isHovered ? 'text-cyan-300' : 'text-gray-400'}`}>
                    {item.label}
                  </span>
                  <span className={`text-sm font-bold transition-colors ${isHovered ? 'text-white' : 'text-gray-300'}`}>
                    {item.value} {item.target && `/ ${item.target}`}
                  </span>
                </div>

                <div className="relative h-8 bg-gray-700/50 rounded-lg overflow-hidden">
                  {item.target && (
                    <div
                      className="absolute top-0 left-0 h-full bg-gray-600/50 rounded-lg transition-all duration-500"
                      style={{ width: `${targetPercent}%` }}
                    ></div>
                  )}

                  <div
                    className={`absolute top-0 left-0 h-full rounded-lg transition-all duration-500 ${isHovered ? 'opacity-100' : 'opacity-90'}`}
                    style={{
                      width: `${valuePercent}%`,
                      background: `linear-gradient(90deg, ${item.color}, ${item.color}dd)`,
                      boxShadow: isHovered ? `0 0 20px ${item.color}88` : 'none',
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"></div>
                  </div>

                  {isHovered && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-white text-xs font-bold drop-shadow-lg">
                        {item.target ? `${((item.value / item.target) * 100).toFixed(1)}%` : `${item.value}`}
                      </span>
                    </div>
                  )}
                </div>

                {isHovered && (
                  <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 z-10 bg-gray-900 border border-cyan-400 rounded-lg p-3 shadow-xl animate-fade-in">
                    <div className="text-xs space-y-1">
                      <div className="flex justify-between space-x-4">
                        <span className="text-gray-400">Atual:</span>
                        <span className="text-white font-bold">{item.value}</span>
                      </div>
                      {item.target && (
                        <>
                          <div className="flex justify-between space-x-4">
                            <span className="text-gray-400">Meta:</span>
                            <span className="text-cyan-400 font-bold">{item.target}</span>
                          </div>
                          <div className="flex justify-between space-x-4">
                            <span className="text-gray-400">Faltam:</span>
                            <span className="text-yellow-400 font-bold">{Math.max(0, item.target - item.value)}</span>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-cyan-400"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-cyan-500/30 p-6 backdrop-blur-sm hover:border-cyan-500/50 transition-all">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Performance Radar</h3>
            <p className="text-xs text-gray-400">Métricas integradas</p>
          </div>
        </div>

        <div className="relative">
          <svg viewBox="0 0 200 200" className="w-full h-64">
            <defs>
              <radialGradient id="radarGlow" cx="50%" cy="50%">
                <stop offset="0%" stopColor="rgba(6, 182, 212, 0.3)" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>

            {[20, 40, 60, 80].map((radius, i) => (
              <circle
                key={i}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="rgba(156, 163, 175, 0.2)"
                strokeWidth="1"
              />
            ))}

            {radarMetrics.map((metric, i) => {
              const point = getRadarPoint(metric.max, metric.max, metric.angle, 80);
              return (
                <line
                  key={i}
                  x1="100"
                  y1="100"
                  x2={point.x}
                  y2={point.y}
                  stroke="rgba(156, 163, 175, 0.3)"
                  strokeWidth="1"
                />
              );
            })}

            <path d={radarPath} fill="url(#radarGlow)" stroke="rgb(6, 182, 212)" strokeWidth="2" className="transition-all duration-500" />

            {radarPoints.map((point, i) => (
              <circle
                key={i}
                cx={point.x}
                cy={point.y}
                r="4"
                fill="rgb(6, 182, 212)"
                stroke="white"
                strokeWidth="2"
                className="cursor-pointer hover:r-6 transition-all"
                onMouseEnter={() => setHoveredMetric(radarMetrics[i].label)}
                onMouseLeave={() => setHoveredMetric(null)}
              />
            ))}

            {radarMetrics.map((metric, i) => {
              const labelPoint = getRadarPoint(metric.max, metric.max, metric.angle, 95);
              return (
                <text
                  key={i}
                  x={labelPoint.x}
                  y={labelPoint.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className={`text-xs font-bold transition-all ${hoveredMetric === metric.label ? 'fill-cyan-300' : 'fill-gray-400'}`}
                >
                  {metric.label}
                </text>
              );
            })}
          </svg>

          {hoveredMetric && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-900/95 border border-cyan-400 rounded-lg p-3 shadow-xl z-10 animate-fade-in">
              <div className="text-center">
                <div className="text-cyan-300 text-xs font-semibold mb-1">{hoveredMetric}</div>
                <div className="text-white text-lg font-bold">
                  {radarMetrics.find(m => m.label === hoveredMetric)?.value.toFixed(1)}%
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-cyan-500/30 p-6 backdrop-blur-sm hover:border-cyan-500/50 transition-all">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <Award className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Taxa de Conversão</h3>
            <p className="text-xs text-gray-400">Atendimentos convertidos</p>
          </div>
        </div>

        <div className="relative w-48 h-48 mx-auto">
          <svg viewBox="0 0 100 100" className="transform -rotate-90">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(156, 163, 175, 0.2)" strokeWidth="8" />

            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="url(#conversionGradient)"
              strokeWidth="8"
              strokeDasharray={`${(conversionData.converted / conversionData.total) * 251.2} 251.2`}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />

            <defs>
              <linearGradient id="conversionGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgb(34, 197, 94)" />
                <stop offset="100%" stopColor="rgb(16, 185, 129)" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-bold text-white">
              {((conversionData.converted / conversionData.total) * 100).toFixed(1)}%
            </div>
            <div className="text-xs text-gray-400 mt-1">
              {conversionData.converted} / {conversionData.total}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 rounded-2xl border border-cyan-500/30 p-6 backdrop-blur-sm hover:border-cyan-500/50 transition-all">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Progresso da Cota</h3>
            <p className="text-xs text-gray-400">Meta mensal</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative h-6 bg-gray-700/50 rounded-full overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full transition-all duration-1000"
              style={{
                width: `${Math.min((quotaData.current / quotaData.target) * 100, 100)}%`,
                boxShadow: '0 0 20px rgba(234, 179, 8, 0.5)',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent"></div>
              <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent"></div>
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white text-xs font-bold drop-shadow-lg">
                {((quotaData.current / quotaData.target) * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-black/30 rounded-lg p-3 text-center">
              <div className="text-xs text-gray-400 mb-1">Atual</div>
              <div className="text-lg font-bold text-white">R$ {quotaData.current.toLocaleString()}</div>
            </div>

            <div className="bg-black/30 rounded-lg p-3 text-center">
              <div className="text-xs text-gray-400 mb-1">Meta</div>
              <div className="text-lg font-bold text-cyan-400">R$ {quotaData.target.toLocaleString()}</div>
            </div>

            <div className="bg-black/30 rounded-lg p-3 text-center">
              <div className="text-xs text-gray-400 mb-1">Faltam</div>
              <div className="text-lg font-bold text-yellow-400">
                R$ {Math.max(0, quotaData.target - quotaData.current).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}
