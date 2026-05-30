import { useSimulationStore } from '@/store/simulationStore';
import { presets } from '@/engine/presets';
import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight, Magnet, Move, Plus } from 'lucide-react';

export default function ControlPanel() {
  const {
    G, softening, dt, damping,
    isPlaying, activePreset, interactionMode,
    isPanelOpen,
    setParam, togglePlay, reset, setPreset,
    setInteractionMode, setPanelOpen,
  } = useSimulationStore();

  if (!isPanelOpen) {
    return (
      <button
        onClick={() => setPanelOpen(true)}
        className="fixed right-0 top-1/2 -translate-y-1/2 glass-button p-2 rounded-l-lg rounded-r-none z-20"
      >
        <ChevronLeft size={18} />
      </button>
    );
  }

  return (
    <div className="fixed right-4 top-4 bottom-4 w-72 glass-panel p-4 flex flex-col gap-4 z-20 overflow-y-auto">
      <div className="flex items-center justify-between">
        <h2 className="font-orbitron text-sm tracking-wider text-particle-cyan">控制面板</h2>
        <button
          onClick={() => setPanelOpen(false)}
          className="glass-button p-1.5"
        >
          <ChevronRight size={14} />
        </button>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-particle-cyan/20 to-transparent" />

      <div className="flex gap-2">
        <button
          onClick={togglePlay}
          className="glass-button flex-1 py-2 flex items-center justify-center gap-2 text-xs"
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          {isPlaying ? '暂停' : '播放'}
        </button>
        <button
          onClick={() => {
            const presetIndex = presets.findIndex(p => p.name === activePreset);
            if (presetIndex >= 0) {
              reset();
              setPreset(activePreset);
            }
          }}
          className="glass-button flex-1 py-2 flex items-center justify-center gap-2 text-xs"
        >
          <RotateCcw size={14} />
          重置
        </button>
      </div>

      <div className="space-y-1">
        <h3 className="font-exo text-xs text-gray-400 uppercase tracking-wider">预设场景</h3>
        <div className="grid grid-cols-2 gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.name}
              onClick={() => setPreset(preset.name)}
              className={`py-1.5 px-2 rounded-lg text-xs transition-all ${
                activePreset === preset.name
                  ? 'bg-particle-cyan/20 border border-particle-cyan/40 text-particle-cyan'
                  : 'glass-button text-gray-400'
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-particle-cyan/20 to-transparent" />

      <div className="space-y-3">
        <h3 className="font-exo text-xs text-gray-400 uppercase tracking-wider">模拟参数</h3>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">引力常数 G</span>
            <span className="hud-value text-xs">{G.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={G}
            onChange={(e) => setParam('G', parseFloat(e.target.value))}
            className="slider-cosmos"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">软化参数 ε</span>
            <span className="hud-value text-xs">{softening.toFixed(1)}</span>
          </div>
          <input
            type="range"
            min="1"
            max="50"
            step="1"
            value={softening}
            onChange={(e) => setParam('softening', parseFloat(e.target.value))}
            className="slider-cosmos"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">时间步长 Δt</span>
            <span className="hud-value text-xs">{dt.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="2"
            step="0.1"
            value={dt}
            onChange={(e) => setParam('dt', parseFloat(e.target.value))}
            className="slider-cosmos"
          />
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">阻尼系数</span>
            <span className="hud-value text-xs">{damping.toFixed(3)}</span>
          </div>
          <input
            type="range"
            min="0.98"
            max="1"
            step="0.001"
            value={damping}
            onChange={(e) => setParam('damping', parseFloat(e.target.value))}
            className="slider-cosmos"
          />
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-particle-cyan/20 to-transparent" />

      <div className="space-y-1">
        <h3 className="font-exo text-xs text-gray-400 uppercase tracking-wider">交互模式</h3>
        <div className="flex gap-1.5">
          {[
            { mode: 'attract' as const, icon: Magnet, label: '吸引', color: 'text-particle-cyan' },
            { mode: 'repel' as const, icon: Move, label: '排斥', color: 'text-particle-orange' },
            { mode: 'add' as const, icon: Plus, label: '添加', color: 'text-particle-green' },
          ].map(({ mode, icon: Icon, label, color }) => (
            <button
              key={mode}
              onClick={() => setInteractionMode(mode)}
              className={`glass-button flex-1 py-2 flex flex-col items-center gap-1 text-xs ${
                interactionMode === mode ? `${color} border-current` : 'text-gray-500'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-gray-500 mt-1">
          {interactionMode === 'attract' && '按住鼠标吸引粒子'}
          {interactionMode === 'repel' && '按住鼠标排斥粒子'}
          {interactionMode === 'add' && '点击添加质量点'}
        </p>
      </div>
    </div>
  );
}
