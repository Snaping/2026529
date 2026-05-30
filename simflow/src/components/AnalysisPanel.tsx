import { Activity, Gauge, Zap, Droplets, ArrowRight, RotateCcw } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { formatNumber, getFlowState, getFlowStateColor } from '@/utils/analysis';

interface DataCardProps {
  label: string;
  value: string;
  unit?: string;
  icon: React.ReactNode;
  color?: string;
  trend?: 'up' | 'down' | 'stable';
}

const DataCard = ({ label, value, unit, icon, color = 'text-cyan-400', trend }: DataCardProps) => (
  <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/50">
    <div className="flex items-center gap-2 mb-2">
      <div className={`${color} opacity-80`}>{icon}</div>
      <span className="text-xs text-slate-400">{label}</span>
      {trend && (
        <ArrowRight
          size={12}
          className={`ml-auto ${
            trend === 'up'
              ? 'text-green-400 rotate-[-45deg]'
              : trend === 'down'
              ? 'text-red-400 rotate-45'
              : 'text-slate-500'
          }`}
        />
      )}
    </div>
    <div className="flex items-baseline gap-1">
      <span className={`text-xl font-mono font-semibold ${color}`}>{value}</span>
      {unit && <span className="text-xs text-slate-500">{unit}</span>}
    </div>
  </div>
);

export const AnalysisPanel = () => {
  const { analysisData, currentScene, params, particleCount } = useSimulationStore();

  if (!analysisData) {
    return (
      <div className="absolute top-4 left-4 w-80 bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl p-6">
        <div className="flex items-center justify-center gap-3 text-slate-400">
          <RotateCcw size={20} className="animate-spin" />
          <span>正在收集分析数据...</span>
        </div>
      </div>
    );
  }

  const flowState = getFlowState(analysisData.reynoldsNumber);
  const flowStateColor = getFlowStateColor(analysisData.reynoldsNumber);

  return (
    <div className="absolute top-4 left-4 w-80 bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <Activity size={20} className="text-cyan-400" />
          <h2 className="text-lg font-semibold text-white">流体力学分析</h2>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-slate-400">当前场景:</span>
          <span className="text-sm font-medium text-cyan-400">{currentScene.name}</span>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div
          className="rounded-xl p-4 border"
          style={{
            backgroundColor: `${flowStateColor}15`,
            borderColor: `${flowStateColor}40`,
          }}
        >
          <div className="text-xs text-slate-400 mb-1">流动状态 (Flow State)</div>
          <div className="text-xl font-semibold" style={{ color: flowStateColor }}>
            {flowState}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            雷诺数 Re = {formatNumber(analysisData.reynoldsNumber)}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <DataCard
            label="平均流速"
            value={formatNumber(analysisData.avgVelocity, 3)}
            unit="m/s"
            icon={<Droplets size={16} />}
            color="text-blue-400"
          />
          <DataCard
            label="最大流速"
            value={formatNumber(analysisData.maxVelocity, 3)}
            unit="m/s"
            icon={<Zap size={16} />}
            color="text-yellow-400"
          />
          <DataCard
            label="平均压力"
            value={formatNumber(analysisData.avgPressure, 2)}
            unit="Pa"
            icon={<Gauge size={16} />}
            color="text-green-400"
          />
          <DataCard
            label="最大压力"
            value={formatNumber(analysisData.maxPressure, 2)}
            unit="Pa"
            icon={<Gauge size={16} />}
            color="text-red-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <DataCard
            label="平均密度"
            value={formatNumber(analysisData.avgDensity, 1)}
            unit="kg/m³"
            icon={<Droplets size={16} />}
            color="text-purple-400"
          />
          <DataCard
            label="涡量"
            value={formatNumber(analysisData.vorticity, 4)}
            unit="1/s"
            icon={<RotateCcw size={16} />}
            color="text-pink-400"
          />
        </div>

        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <div className="text-xs text-slate-400 mb-2">动能 (Kinetic Energy)</div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-mono font-semibold text-orange-400">
              {formatNumber(analysisData.kineticEnergy, 2)}
            </span>
            <span className="text-xs text-slate-500">J</span>
          </div>
          <div className="mt-2 h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-300"
              style={{
                width: `${Math.min((analysisData.kineticEnergy / 10000) * 100, 100)}%`,
              }}
            />
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
          <h4 className="text-xs font-medium text-slate-400 mb-3">当前物理参数</h4>
          <div className="grid grid-cols-2 gap-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">粘度:</span>
              <span className="text-slate-300 font-mono">{params.viscosity.toFixed(3)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">密度:</span>
              <span className="text-slate-300 font-mono">{params.restDensity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">重力:</span>
              <span className="text-slate-300 font-mono">{params.gravity.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">粒子数:</span>
              <span className="text-slate-300 font-mono">{particleCount}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-3 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-t border-cyan-500/20">
        <div className="text-xs text-cyan-400/80">
          <strong>流体理论:</strong> 基于光滑粒子流体动力学(SPH)方法求解纳维-斯托克斯方程，
          模拟不可压缩流体的运动。粒子间通过核函数计算相互作用力，包括压力、粘性和表面张力。
        </div>
      </div>
    </div>
  );
};
