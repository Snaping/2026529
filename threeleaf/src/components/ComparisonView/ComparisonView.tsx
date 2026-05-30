import React from 'react';
import { X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { TRILOBITE_DATA } from '@/data/trilobites';
import { GEOLOGIC_PERIODS } from '@/data/periods';
import { generateTrilobitePath } from '@/utils/morphing';

export const ComparisonView: React.FC = () => {
  const { showComparison, toggleComparison } = useStore();

  if (!showComparison) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-6xl mx-4 bg-slate-900/95 rounded-2xl border border-slate-700 p-6 max-h-[90vh] overflow-auto">
        <button
          onClick={toggleComparison}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        <h2 className="text-2xl font-bold text-white mb-6 text-center" style={{ fontFamily: 'Cinzel, serif' }}>
          三叶虫形态演化对比
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {TRILOBITE_DATA.map((trilobite, index) => {
            const period = GEOLOGIC_PERIODS.find(p => p.id === trilobite.periodId);
            const path = generateTrilobitePath({
              bodyLength: trilobite.bodyLength,
              bodyWidth: trilobite.bodyWidth,
              spineLength: trilobite.spineLength,
              eyeSize: trilobite.eyeSize,
              pygidiumSize: trilobite.pygidiumSize,
            });

            return (
              <div 
                key={trilobite.periodId}
                className="bg-slate-800/80 rounded-xl p-4 border border-slate-700/50 hover:border-amber-500/50 transition-all duration-300"
              >
                <div 
                  className="text-center mb-2 py-1 rounded"
                  style={{ backgroundColor: period?.color + '40' }}
                >
                  <span className="text-sm font-bold text-white">{period?.nameCN}</span>
                </div>

                <svg viewBox="0 0 100 120" className="w-full h-32">
                  <defs>
                    <linearGradient id={`grad-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#d4a574" />
                      <stop offset="100%" stopColor="#8b6914" />
                    </linearGradient>
                  </defs>
                  <path 
                    d={path} 
                    fill={`url(#grad-${index})`}
                    stroke="#6b4423"
                    strokeWidth="0.8"
                  />
                  <path 
                    d="M 50,15 L 50,90" 
                    stroke="#e8c9a0" 
                    strokeWidth="3"
                    opacity="0.6"
                  />
                  {Array.from({ length: trilobite.thoraxSegments }).map((_, i) => {
                    const y = 20 + i * (55 / trilobite.thoraxSegments);
                    const width = 18 - Math.abs(i - trilobite.thoraxSegments / 2) * 0.5;
                    return (
                      <line 
                        key={i}
                        x1={50 - width} 
                        y1={y} 
                        x2={50 + width} 
                        y2={y} 
                        stroke="#8b6914" 
                        strokeWidth="0.5"
                        opacity="0.5"
                      />
                    );
                  })}
                  <ellipse 
                    cx={50 - trilobite.eyeSize - 2} 
                    cy={22} 
                    rx={trilobite.eyeSize / 2} 
                    ry={trilobite.eyeSize / 3}
                    fill="#2d3436"
                    opacity="0.8"
                  />
                  <ellipse 
                    cx={50 + trilobite.eyeSize + 2} 
                    cy={22} 
                    rx={trilobite.eyeSize / 2} 
                    ry={trilobite.eyeSize / 3}
                    fill="#2d3436"
                    opacity="0.8"
                  />
                </svg>

                <div className="text-center mt-2">
                  <p className="text-sm font-bold text-amber-400">{trilobite.speciesCN}</p>
                  <p className="text-xs text-slate-400 italic">{trilobite.speciesName}</p>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-700/50 rounded p-1 text-center">
                    <span className="text-slate-400">体长</span>
                    <p className="text-white font-bold">{trilobite.bodyLength}</p>
                  </div>
                  <div className="bg-slate-700/50 rounded p-1 text-center">
                    <span className="text-slate-400">眼径</span>
                    <p className="text-white font-bold">{trilobite.eyeSize}</p>
                  </div>
                  <div className="bg-slate-700/50 rounded p-1 text-center">
                    <span className="text-slate-400">胸节</span>
                    <p className="text-white font-bold">{trilobite.thoraxSegments}</p>
                  </div>
                  <div className="bg-slate-700/50 rounded p-1 text-center">
                    <span className="text-slate-400">尾甲</span>
                    <p className="text-white font-bold">{trilobite.pygidiumSize}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 p-4 bg-slate-800/50 rounded-xl">
          <h3 className="text-lg font-bold text-white mb-3">演化趋势总结</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-300">
            <div>
              <p className="text-amber-400 font-medium mb-1">体型变化：</p>
              <p>寒武纪(原始小型) → 奥陶纪(增大) → 志留纪(紧凑) → 泥盆纪(中等) → 石炭纪(小型化) → 二叠纪(最小)</p>
            </div>
            <div>
              <p className="text-cyan-400 font-medium mb-1">眼睛演化：</p>
              <p>寒武纪(小) → 奥陶纪(增大) → 志留纪(中等) → 泥盆纪(最大) → 石炭纪(缩小) → 二叠纪(退化)</p>
            </div>
            <div>
              <p className="text-emerald-400 font-medium mb-1">尾甲演化：</p>
              <p>寒武纪(极小) → 奥陶纪(增大) → 志留纪(中等) → 泥盆纪(较大) → 石炭纪(大) → 二叠纪(最大)</p>
            </div>
            <div>
              <p className="text-orange-400 font-medium mb-1">生态适应：</p>
              <p>浅海浮游 → 活跃游泳 → 底栖防御 → 深海低氧环境适应</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
