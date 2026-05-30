import React, { useMemo } from 'react';
import { usePhotosynthesisStore } from '../../store/usePhotosynthesisStore';
import { Wind, Droplets, Zap, Leaf } from 'lucide-react';

export const DataMonitor: React.FC = () => {
  const { animation, oxygenHistory } = usePhotosynthesisStore();

  const chartWidth = 280;
  const chartHeight = 120;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  const minLevel = 19;
  const maxLevel = 25;

  const { points, maxY, minY } = useMemo(() => {
    if (oxygenHistory.length < 2) {
      return { points: '', maxY: maxLevel, minY: minLevel };
    }

    const visiblePoints = oxygenHistory.slice(-60);
    const stepX = innerWidth / (visiblePoints.length - 1);

    const pointStr = visiblePoints
      .map((point, index) => {
        const x = padding.left + index * stepX;
        const normalizedY = (point.level - minLevel) / (maxLevel - minLevel);
        const y = padding.top + innerHeight * (1 - normalizedY);
        return `${x},${y}`;
      })
      .join(' ');

    return { points: pointStr, maxY: maxLevel, minY: minLevel };
  }, [oxygenHistory, innerWidth, innerHeight, padding.left, padding.top]);

  const gradientId = 'oxygen-chart-gradient';
  const areaId = 'oxygen-chart-area';

  const currentOxygen = animation.oxygenLevel.toFixed(2);
  const currentCO2 = (animation.co2Level * 100).toFixed(2);
  const currentGlucose = animation.glucoseLevel.toFixed(1);
  const currentATP = animation.atpLevel.toFixed(1);

  const oxygenTrend = oxygenHistory.length >= 2
    ? oxygenHistory[oxygenHistory.length - 1].level - oxygenHistory[oxygenHistory.length - 2].level
    : 0;

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-white/50">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
        <Leaf className="w-5 h-5 text-green-500" />
        实时数据监测
      </h3>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-green-500" />
            <span className="text-sm font-medium text-gray-700">氧气浓度</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-green-600">{currentOxygen}%</span>
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                oxygenTrend > 0
                  ? 'bg-green-100 text-green-700'
                  : oxygenTrend < 0
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-700'
              }`}
            >
              {oxygenTrend > 0 ? '↑' : oxygenTrend < 0 ? '↓' : '→'}
            </span>
          </div>
        </div>

        <div className="relative">
          <svg width={chartWidth} height={chartHeight} className="overflow-visible">
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#22c55e" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
              </linearGradient>
            </defs>

            {[0, 0.25, 0.5, 0.75, 1].map((t, i) => (
              <line
                key={i}
                x1={padding.left}
                y1={padding.top + innerHeight * t}
                x2={chartWidth - padding.right}
                y2={padding.top + innerHeight * t}
                stroke="#e5e7eb"
                strokeWidth="1"
              />
            ))}

            {[0, 0.5, 1].map((t, i) => {
              const value = maxY - (maxY - minY) * t;
              return (
                <text
                  key={i}
                  x={padding.left - 8}
                  y={padding.top + innerHeight * t + 4}
                  textAnchor="end"
                  className="text-xs fill-gray-500"
                  style={{ fontSize: '10px' }}
                >
                  {value.toFixed(0)}%
                </text>
              );
            })}

            {points && (
              <>
                <polygon
                  id={areaId}
                  points={`${padding.left},${padding.top + innerHeight} ${points} ${
                    padding.left + innerWidth
                  },${padding.top + innerHeight}`}
                  fill={`url(#${gradientId})`}
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}

            {oxygenHistory.length > 0 && (
              <circle
                cx={padding.left + innerWidth}
                cy={
                  padding.top +
                  innerHeight *
                    (1 -
                      (oxygenHistory[oxygenHistory.length - 1].level - minY) /
                        (maxY - minY))
                }
                r="4"
                fill="#22c55e"
                stroke="white"
                strokeWidth="2"
              />
            )}

            <text
              x={chartWidth / 2}
              y={chartHeight - 8}
              textAnchor="middle"
              className="text-xs fill-gray-500"
              style={{ fontSize: '10px' }}
            >
              时间 →
            </text>
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <Droplets className="w-4 h-4 text-gray-500" />
            <span className="text-xs text-gray-600">CO₂浓度</span>
          </div>
          <div className="text-lg font-bold text-gray-800">{currentCO2}%</div>
          <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
            <div
              className="bg-gray-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${((animation.co2Level - 0.02) / 0.04) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-pink-50 to-rose-100 rounded-xl p-3">
          <div className="flex items-center gap-2 mb-1">
            <Leaf className="w-4 h-4 text-pink-500" />
            <span className="text-xs text-pink-600">葡萄糖</span>
          </div>
          <div className="text-lg font-bold text-pink-700">{currentGlucose} mg</div>
          <div className="w-full bg-pink-200 rounded-full h-1.5 mt-2">
            <div
              className="bg-pink-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${animation.glucoseLevel}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-yellow-100 rounded-xl p-3 col-span-2">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-amber-600">ATP 能量</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-lg font-bold text-amber-700">{currentATP}%</div>
            <div className="text-xs text-amber-600">活跃</div>
          </div>
          <div className="w-full bg-amber-200 rounded-full h-2 mt-2">
            <div
              className="bg-gradient-to-r from-amber-400 to-yellow-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${animation.atpLevel}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 mb-2">图例说明</div>
        <div className="flex flex-wrap gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-blue-400" />
            <span className="text-xs text-gray-600">H₂O 水</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-emerald-400" />
            <span className="text-xs text-gray-600">O₂ 氧气</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-gray-400" />
            <span className="text-xs text-gray-600">CO₂ 二氧化碳</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <span className="text-xs text-gray-600">ATP 能量</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-violet-400" />
            <span className="text-xs text-gray-600">NADPH</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-pink-400" />
            <span className="text-xs text-gray-600">葡萄糖</span>
          </div>
        </div>
      </div>
    </div>
  );
};
