import React from 'react';
import { Bug, Calendar, Ruler, Eye, Target, BookOpen } from 'lucide-react';
import { useStore } from '@/store/useStore';

export const InfoPanel: React.FC = () => {
  const { currentTrilobite, currentPeriod, environmentData } = useStore();

  if (!currentTrilobite || !currentPeriod) return null;

  return (
    <div className="w-80 bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-700/50 overflow-hidden">
      <div 
        className="p-4"
        style={{ backgroundColor: currentPeriod.color + '40' }}
      >
        <div className="flex items-center gap-3">
          <div 
            className="p-2 rounded-lg"
            style={{ backgroundColor: currentPeriod.color }}
          >
            <Bug className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white" style={{ fontFamily: 'Cinzel, serif' }}>
              {currentTrilobite.speciesCN}
            </h2>
            <p className="text-sm text-slate-300 italic">
              {currentTrilobite.speciesName}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-amber-400" />
          <div>
            <p className="text-xs text-slate-400">地质时期</p>
            <p className="text-white font-medium">
              {currentPeriod.nameCN} ({currentPeriod.startYear}-{currentPeriod.endYear} Mya)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Ruler className="w-4 h-4 text-emerald-400" />
              <span className="text-xs text-slate-400">体长指数</span>
            </div>
            <p className="text-lg font-bold text-white">{currentTrilobite.bodyLength}</p>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-slate-400">胸节数</span>
            </div>
            <p className="text-lg font-bold text-white">{currentTrilobite.thoraxSegments}</p>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-slate-400">眼睛大小</span>
            </div>
            <p className="text-lg font-bold text-white">{currentTrilobite.eyeSize}</p>
          </div>
          <div className="bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Ruler className="w-4 h-4 text-orange-400" />
              <span className="text-xs text-slate-400">尾甲大小</span>
            </div>
            <p className="text-lg font-bold text-white">{currentTrilobite.pygidiumSize}</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            形态特征
          </h3>
          <ul className="space-y-1">
            {currentTrilobite.features.map((feature, index) => (
              <li key={index} className="text-sm text-slate-300 flex items-start gap-2">
                <span className="text-amber-400 mt-1">•</span>
                {feature}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-700/30 rounded-lg p-3 border border-slate-600/50">
          <h3 className="text-sm font-semibold text-emerald-400 mb-2">演化原因分析</h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            {currentTrilobite.evolutionReason}
          </p>
        </div>

        {environmentData && (
          <div className="bg-gradient-to-r from-slate-700/50 to-slate-700/30 rounded-lg p-3">
            <h3 className="text-sm font-semibold text-cyan-400 mb-2">同期环境数据</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-400">氧气含量:</span>
                <span className="text-white ml-1">{environmentData.oxygenLevel.toFixed(1)}%</span>
              </div>
              <div>
                <span className="text-slate-400">平均温度:</span>
                <span className="text-white ml-1">{environmentData.temperature.toFixed(1)}°C</span>
              </div>
              <div>
                <span className="text-slate-400">海平面:</span>
                <span className="text-white ml-1">{environmentData.seaLevel.toFixed(0)}m</span>
              </div>
              <div>
                <span className="text-slate-400">CO₂浓度:</span>
                <span className="text-white ml-1">{environmentData.co2Level.toFixed(0)}ppm</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
