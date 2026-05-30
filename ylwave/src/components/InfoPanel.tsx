
import { Info, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { useSimulationStore } from '@/store/simulationStore';
import { calculateGravitationalWaveFrequency, calculateWaveAmplitude, formatScientific } from '@/utils/physics';

export function InfoPanel() {
  const [isExpanded, setIsExpanded] = useState(true);

  const { blackHoleMass1, blackHoleMass2, separation, detectorDistance, time } =
    useSimulationStore();

  const frequency = calculateGravitationalWaveFrequency(blackHoleMass1, blackHoleMass2, separation);
  const amplitude = calculateWaveAmplitude(blackHoleMass1, blackHoleMass2, separation, detectorDistance / 100);
  const totalMass = blackHoleMass1 + blackHoleMass2;
  const chirpMass = Math.pow((blackHoleMass1 * blackHoleMass2), 3 / 5) / Math.pow(totalMass, 1 / 5);

  return (
    <div className="fixed bottom-4 left-4 z-50 w-80 bg-slate-900/90 backdrop-blur-xl rounded-xl border border-purple-500/30 shadow-2xl shadow-purple-500/10 overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-3 flex items-center justify-between text-left hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Info size={18} className="text-purple-400" />
          <span className="font-semibold text-purple-400">引力波科学信息</span>
        </div>
        {isExpanded ? <ChevronDown size={18} className="text-slate-400" /> : <ChevronUp size={18} className="text-slate-400" />}
      </button>

      {isExpanded && (
        <div className="p-4 pt-0 space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-800/50 rounded-lg p-2">
              <div className="text-xs text-slate-500">总质量</div>
              <div className="text-cyan-400 font-mono">{totalMass.toFixed(1)} M☉</div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-2">
              <div className="text-xs text-slate-500">啁啾质量</div>
              <div className="text-purple-400 font-mono">{chirpMass.toFixed(1)} M☉</div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-2">
              <div className="text-xs text-slate-500">波频率</div>
              <div className="text-cyan-400 font-mono">{formatScientific(frequency, 2)} Hz</div>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-2">
              <div className="text-xs text-slate-500">应变振幅</div>
              <div className="text-green-400 font-mono">{formatScientific(amplitude, 2)}</div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-cyan-400 flex items-center gap-2">
              <span className="w-1 h-3 bg-cyan-400 rounded" />
              什么是引力波？
            </h4>
            <p className="text-slate-300 text-xs leading-relaxed">
              引力波是时空的涟漪，由加速的大质量物体产生。当两个黑洞相互绕转时，
              它们会以引力波的形式辐射能量，导致轨道逐渐衰减，最终合并。
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-purple-400 flex items-center gap-2">
              <span className="w-1 h-3 bg-purple-400 rounded" />
              探测原理
            </h4>
            <p className="text-slate-300 text-xs leading-relaxed">
              LIGO等探测器使用激光干涉仪测量引力波经过时引起的微小空间拉伸。
              当引力波经过时，干涉仪的两臂会以相反的方式变化，产生可测量的干涉信号。
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold text-green-400 flex items-center gap-2">
              <span className="w-1 h-3 bg-green-400 rounded" />
              操作提示
            </h4>
            <ul className="text-slate-400 text-xs space-y-1">
              <li>• 鼠标拖拽旋转视角</li>
              <li>• 滚轮缩放场景</li>
              <li>• 调整参数观察波形变化</li>
              <li>• 探测器臂长变化模拟应变效应</li>
            </ul>
          </div>

          <div className="text-xs text-slate-500 text-center pt-2 border-t border-slate-700/50">
            模拟时间: {time.toFixed(2)}s | 基于爱因斯坦广义相对论
          </div>
        </div>
      )}
    </div>
  );
}
