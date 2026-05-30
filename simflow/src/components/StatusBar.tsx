import { Activity, Cpu, Droplets, Timer } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { formatNumber } from '@/utils/analysis';

export const StatusBar = () => {
  const { fps, particleCount, isRunning, currentScene } = useSimulationStore();

  const memoryUsage = Math.round(particleCount * 0.08);

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-6 px-6 py-3 bg-slate-900/80 backdrop-blur-xl rounded-full border border-slate-700/50 shadow-2xl">
      <div className="flex items-center gap-2">
        <div
          className={`w-2 h-2 rounded-full ${
            isRunning ? 'bg-green-400 animate-pulse' : 'bg-amber-400'
          }`}
        />
        <span className="text-sm text-slate-300">
          {isRunning ? '运行中' : '已暂停'}
        </span>
      </div>

      <div className="w-px h-6 bg-slate-700" />

      <div className="flex items-center gap-2">
        <Activity size={16} className="text-cyan-400" />
        <span className="text-sm text-slate-400">FPS:</span>
        <span
          className={`text-sm font-mono font-medium ${
            fps >= 50 ? 'text-green-400' : fps >= 30 ? 'text-yellow-400' : 'text-red-400'
          }`}
        >
          {fps}
        </span>
      </div>

      <div className="w-px h-6 bg-slate-700" />

      <div className="flex items-center gap-2">
        <Droplets size={16} className="text-blue-400" />
        <span className="text-sm text-slate-400">粒子:</span>
        <span className="text-sm font-mono font-medium text-blue-400">
          {formatNumber(particleCount)}
        </span>
      </div>

      <div className="w-px h-6 bg-slate-700" />

      <div className="flex items-center gap-2">
        <Cpu size={16} className="text-purple-400" />
        <span className="text-sm text-slate-400">内存:</span>
        <span className="text-sm font-mono font-medium text-purple-400">
          {memoryUsage} MB
        </span>
      </div>

      <div className="w-px h-6 bg-slate-700" />

      <div className="flex items-center gap-2">
        <Timer size={16} className="text-orange-400" />
        <span className="text-sm text-slate-400">场景:</span>
        <span className="text-sm font-medium text-orange-400">
          {currentScene.name}
        </span>
      </div>
    </div>
  );
};
