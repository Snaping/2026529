import { useSimulationStore } from '@/store/simulationStore';
import { Activity, Zap, Gauge, Orbit, Layers, Clock } from 'lucide-react';

export default function DataDashboard() {
  const { totalEnergy, avgSpeed, maxSpeed, clustering, particleCount, elapsedSteps } = useSimulationStore();

  const stats = [
    { icon: Layers, label: '粒子数', value: particleCount, color: 'text-particle-cyan' },
    { icon: Zap, label: '总动能', value: totalEnergy.toFixed(1), color: 'text-particle-magenta' },
    { icon: Gauge, label: '平均速度', value: avgSpeed.toFixed(3), color: 'text-particle-green' },
    { icon: Activity, label: '最大速度', value: maxSpeed.toFixed(3), color: 'text-particle-orange' },
    { icon: Orbit, label: '聚集度', value: clustering.toFixed(4), color: 'text-particle-cyan' },
    { icon: Clock, label: '模拟步数', value: elapsedSteps, color: 'text-gray-400' },
  ];

  return (
    <div className="fixed left-4 bottom-4 glass-panel p-3 z-20">
      <div className="grid grid-cols-3 gap-x-4 gap-y-2">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="flex items-center gap-2 min-w-[120px]">
            <Icon size={12} className={`${color} opacity-60`} />
            <div>
              <div className="text-[9px] text-gray-500 uppercase tracking-wider">{label}</div>
              <div className="hud-value text-xs font-orbitron">{value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
