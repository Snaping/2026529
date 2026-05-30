import React from 'react';
import { TrendingUp, Activity, Leaf, Waves, AlertTriangle, Eye } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { EVOLUTION_ANALYSIS } from '@/data/environment';
import { GEOLOGIC_PERIODS } from '@/data/periods';

export const EvolutionAnalysis: React.FC = () => {
  const { currentPeriod } = useStore();

  const currentAnalysis = EVOLUTION_ANALYSIS.find(
    a => a.period === currentPeriod?.nameCN
  );

  const getCorrelationColor = (correlation: string) => {
    switch (correlation) {
      case '极高': return 'text-red-400';
      case '高': return 'text-orange-400';
      case '中': return 'text-yellow-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="w-full bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-4">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
        <Activity className="w-5 h-5 text-amber-400" />
        自然变化与生物演化关系分析
      </h3>

      {currentAnalysis && (
        <div className="bg-gradient-to-r from-amber-500/20 to-transparent rounded-xl p-4 mb-4 border border-amber-500/30">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <span className="font-bold text-amber-400">{currentAnalysis.period}</span>
            <span className={`text-sm font-medium ${getCorrelationColor(currentAnalysis.correlation)}`}>
              相关性: {currentAnalysis.correlation}
            </span>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-slate-300">
              <span className="text-cyan-400 font-medium">环境因子：</span>
              {currentAnalysis.factor}
            </p>
            <p className="text-sm text-slate-300">
              <span className="text-emerald-400 font-medium">形态影响：</span>
              {currentAnalysis.impact}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-slate-300 mb-2">演化趋势总览</h4>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-slate-400">体型变化</span>
            </div>
            <p className="text-sm text-white">
              寒武纪→奥陶纪：增大<br/>
              泥盆纪→二叠纪：缩小
            </p>
          </div>
          
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-slate-400">视觉演化</span>
            </div>
            <p className="text-sm text-white">
              寒武纪→泥盆纪：强化<br/>
              石炭纪→二叠纪：退化
            </p>
          </div>
          
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <Leaf className="w-4 h-4 text-green-400" />
              <span className="text-xs text-slate-400">尾甲演化</span>
            </div>
            <p className="text-sm text-white">
              持续增大<br/>
              游泳能力提升
            </p>
          </div>
          
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <Waves className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-slate-400">生态位</span>
            </div>
            <p className="text-sm text-white">
              浅海→深海<br/>
              活跃→底栖
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-700/50">
        <h4 className="text-sm font-semibold text-slate-300 mb-3">地质时期时间线</h4>
        <div className="flex items-center justify-between">
          {GEOLOGIC_PERIODS.map((period) => (
            <div 
              key={period.id}
              className={`flex flex-col items-center transition-all duration-300 ${
                currentPeriod?.id === period.id ? 'scale-110' : 'opacity-60'
              }`}
            >
              <div 
                className="w-4 h-4 rounded-full mb-1"
                style={{ backgroundColor: period.color }}
              />
              <span className="text-xs text-slate-400">{period.nameCN}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
