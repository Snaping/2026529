import { Play, Pause, RotateCcw, Settings, Droplets, Gauge, Waves, Atom } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { scenePresets } from '@/data/scenePresets';
import type { VisualizationMode } from '@/types/fluid';

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (value: number) => void;
}

const SliderControl = ({ label, value, min, max, step, unit, onChange }: SliderControlProps) => (
  <div className="mb-4">
    <div className="flex justify-between items-center mb-1">
      <span className="text-sm text-slate-300">{label}</span>
      <span className="text-sm font-mono text-cyan-400">
        {value.toFixed(step < 1 ? 2 : 0)}{unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
    />
  </div>
);

const visualizationModes: { id: VisualizationMode; label: string; icon: React.ReactNode }[] = [
  { id: 'particles', label: '粒子', icon: <Droplets size={16} /> },
  { id: 'velocity', label: '速度场', icon: <Waves size={16} /> },
  { id: 'pressure', label: '压力场', icon: <Gauge size={16} /> },
  { id: 'vorticity', label: '涡量', icon: <Atom size={16} /> },
];

export const ControlPanel = () => {
  const {
    params,
    setParams,
    isRunning,
    toggleRunning,
    resetSimulation,
    visualizationMode,
    setVisualizationMode,
    currentScene,
    setCurrentScene,
    mouseInteraction,
    setMouseInteraction,
    particleCount,
  } = useSimulationStore();

  const handleSceneChange = (sceneId: string) => {
    const scene = scenePresets.find(s => s.id === sceneId);
    if (scene) {
      setCurrentScene(scene);
    }
  };

  return (
    <div className="absolute top-4 right-4 w-80 bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden">
      <div className="p-4 border-b border-slate-700/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings size={20} className="text-cyan-400" />
            <h2 className="text-lg font-semibold text-white">控制面板</h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={toggleRunning}
              className={`p-2 rounded-lg transition-all ${
                isRunning
                  ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
                  : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
              }`}
            >
              {isRunning ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <button
              onClick={resetSimulation}
              className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:bg-slate-600/50 transition-all"
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar">
        <div className="mb-6">
          <h3 className="text-sm font-medium text-slate-400 mb-3">场景选择</h3>
          <div className="space-y-2">
            {scenePresets.map((scene) => (
              <button
                key={scene.id}
                onClick={() => handleSceneChange(scene.id)}
                className={`w-full p-3 rounded-xl text-left transition-all ${
                  currentScene.id === scene.id
                    ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-300'
                    : 'bg-slate-800/50 border border-slate-700/50 text-slate-300 hover:bg-slate-700/50'
                }`}
              >
                <div className="font-medium">{scene.name}</div>
                <div className="text-xs opacity-70 mt-1">{scene.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-medium text-slate-400 mb-3">可视化模式</h3>
          <div className="grid grid-cols-4 gap-2">
            {visualizationModes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => setVisualizationMode(mode.id)}
                className={`p-2 rounded-lg flex flex-col items-center gap-1 transition-all ${
                  visualizationMode === mode.id
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                    : 'bg-slate-800/50 text-slate-400 border border-transparent hover:bg-slate-700/50'
                }`}
              >
                {mode.icon}
                <span className="text-xs">{mode.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-medium text-slate-400 mb-3">物理参数</h3>
          <SliderControl
            label="粘度 (Viscosity)"
            value={params.viscosity}
            min={0.001}
            max={5}
            step={0.01}
            unit=" Pa·s"
            onChange={(v) => setParams({ viscosity: v })}
          />
          <SliderControl
            label="静止密度"
            value={params.restDensity}
            min={50}
            max={2000}
            step={10}
            unit=" kg/m³"
            onChange={(v) => setParams({ restDensity: v })}
          />
          <SliderControl
            label="刚度系数"
            value={params.stiffness}
            min={10}
            max={500}
            step={5}
            onChange={(v) => setParams({ stiffness: v })}
          />
          <SliderControl
            label="表面张力"
            value={params.surfaceTension}
            min={0}
            max={0.1}
            step={0.001}
            unit=" N/m"
            onChange={(v) => setParams({ surfaceTension: v })}
          />
          <SliderControl
            label="重力加速度"
            value={params.gravity}
            min={-20}
            max={20}
            step={0.5}
            unit=" m/s²"
            onChange={(v) => setParams({ gravity: v })}
          />
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-medium text-slate-400 mb-3">模拟参数</h3>
          <SliderControl
            label="粒子数量"
            value={particleCount}
            min={300}
            max={3000}
            step={100}
            onChange={(v) => setParams({ particleCount: Math.round(v) })}
          />
          <SliderControl
            label="平滑半径"
            value={params.smoothingRadius}
            min={0.1}
            max={0.6}
            step={0.01}
            unit=" m"
            onChange={(v) => setParams({ smoothingRadius: v })}
          />
          <SliderControl
            label="阻尼系数"
            value={params.damping}
            min={0.9}
            max={1}
            step={0.001}
            onChange={(v) => setParams({ damping: v })}
          />
        </div>

        <div>
          <h3 className="text-sm font-medium text-slate-400 mb-3">交互设置</h3>
          <SliderControl
            label="鼠标作用力"
            value={mouseInteraction.force}
            min={10}
            max={200}
            step={5}
            onChange={(v) => setMouseInteraction({ force: v })}
          />
          <SliderControl
            label="作用半径"
            value={mouseInteraction.radius}
            min={0.5}
            max={3}
            step={0.1}
            unit=" m"
            onChange={(v) => setMouseInteraction({ radius: v })}
          />
        </div>
      </div>

      <div className="p-3 bg-slate-800/50 border-t border-slate-700/50">
        <p className="text-xs text-slate-500 text-center">
          💡 按住鼠标左键拖拽可与流体交互
        </p>
      </div>
    </div>
  );
};
