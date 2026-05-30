import { useSimulationStore } from '../store/simulationStore';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Layers,
  BarChart3,
  BookOpen,
  Settings,
} from 'lucide-react';
import type { SceneType } from '../utils/physics';

const SCENE_LABELS: Record<SceneType, string> = {
  uniform: '均匀塌缩',
  'double-halo': '双晕并合',
  'cosmic-web': '丝状结构',
};

export default function ControlPanel() {
  const {
    params,
    status,
    activeScene,
    stepsPerFrame,
    showControlPanel,
    setParams,
    start,
    pause,
    reset,
    setActiveScene,
    setStepsPerFrame,
    toggleControlPanel,
    toggleTheoryPanel,
    toggleDensityProfile,
  } = useSimulationStore();

  if (!showControlPanel) {
    return (
      <button
        onClick={toggleControlPanel}
        className="fixed top-4 left-4 z-30 p-2 rounded-lg border transition-all duration-300"
        style={{
          background: 'var(--color-bg-card)',
          borderColor: 'var(--color-border)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <Settings size={18} style={{ color: 'var(--color-cyan)' }} />
      </button>
    );
  }

  return (
    <div
      className="fixed top-4 left-4 z-20 w-64 rounded-xl overflow-hidden transition-all duration-300"
      style={{
        background: 'var(--color-bg-card)',
        borderColor: 'var(--color-border)',
        borderWidth: '1px',
        backdropFilter: 'blur(16px)',
      }}
    >
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <h2
          className="text-sm font-semibold tracking-wider"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--color-cyan)' }}
        >
          CONTROLS
        </h2>
        <button
          onClick={toggleControlPanel}
          className="p-1 rounded transition-colors hover:bg-white/5"
        >
          <ChevronLeft size={14} style={{ color: 'var(--color-text-dim)' }} />
        </button>
      </div>

      <div className="p-4 space-y-4 max-h-[calc(100vh-120px)] overflow-y-auto">
        <div>
          <label
            className="text-xs font-medium mb-1.5 block tracking-wide"
            style={{ color: 'var(--color-text-dim)' }}
          >
            预设场景
          </label>
          <div className="grid grid-cols-3 gap-1">
            {(Object.keys(SCENE_LABELS) as SceneType[]).map((scene) => (
              <button
                key={scene}
                onClick={() => setActiveScene(scene)}
                className="px-2 py-1.5 text-xs rounded transition-all duration-200"
                style={{
                  background: activeScene === scene ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.03)',
                  color: activeScene === scene ? 'var(--color-cyan)' : 'var(--color-text-dim)',
                  border: activeScene === scene ? '1px solid rgba(0,212,255,0.3)' : '1px solid transparent',
                  fontFamily: 'var(--font-body)',
                }}
              >
                {SCENE_LABELS[scene]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <ParamSlider
            label="粒子数 N"
            value={params.N}
            min={200}
            max={2000}
            step={100}
            displayValue={String(params.N)}
            onChange={(v) => setParams({ N: v })}
          />
          <ParamSlider
            label="引力常数 G"
            value={params.G}
            min={0.1}
            max={10}
            step={0.1}
            displayValue={params.G.toFixed(1)}
            onChange={(v) => setParams({ G: v })}
          />
          <ParamSlider
            label="软化长度 ε"
            value={params.softening}
            min={0.5}
            max={5}
            step={0.1}
            displayValue={params.softening.toFixed(1)}
            onChange={(v) => setParams({ softening: v })}
          />
          <ParamSlider
            label="时间步长 dt"
            value={params.dt}
            min={0.001}
            max={0.05}
            step={0.001}
            displayValue={params.dt.toFixed(3)}
            onChange={(v) => setParams({ dt: v })}
          />
          <ParamSlider
            label="初始半径 R"
            value={params.initialRadius}
            min={50}
            max={300}
            step={10}
            displayValue={String(params.initialRadius)}
            onChange={(v) => setParams({ initialRadius: v })}
          />
          <ParamSlider
            label="每帧步数"
            value={stepsPerFrame}
            min={1}
            max={10}
            step={1}
            displayValue={String(stepsPerFrame)}
            onChange={(v) => setStepsPerFrame(v)}
          />
        </div>

        <div className="flex gap-2">
          {status === 'running' ? (
            <button
              onClick={pause}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                background: 'rgba(255,107,53,0.15)',
                color: 'var(--color-orange)',
                border: '1px solid rgba(255,107,53,0.3)',
              }}
            >
              <Pause size={14} />
              暂停
            </button>
          ) : (
            <button
              onClick={start}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                background: 'rgba(0,212,255,0.15)',
                color: 'var(--color-cyan)',
                border: '1px solid rgba(0,212,255,0.3)',
              }}
            >
              <Play size={14} />
              {status === 'paused' ? '继续' : '开始'}
            </button>
          )}
          <button
            onClick={reset}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200"
            style={{
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--color-text-dim)',
              border: '1px solid var(--color-border)',
            }}
          >
            <RotateCcw size={14} />
          </button>
        </div>

        <div
          className="pt-3 border-t space-y-2"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <button
            onClick={toggleTheoryPanel}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all duration-200"
            style={{
              background: 'rgba(255,255,255,0.03)',
              color: 'var(--color-text)',
              border: '1px solid var(--color-border)',
            }}
          >
            <BookOpen size={14} style={{ color: 'var(--color-cyan)' }} />
            理论详解
            <ChevronRight size={12} style={{ color: 'var(--color-text-dim)', marginLeft: 'auto' }} />
          </button>
          <button
            onClick={toggleDensityProfile}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all duration-200"
            style={{
              background: 'rgba(255,255,255,0.03)',
              color: 'var(--color-text)',
              border: '1px solid var(--color-border)',
            }}
          >
            <BarChart3 size={14} style={{ color: 'var(--color-orange)' }} />
            密度轮廓
            <ChevronRight size={12} style={{ color: 'var(--color-text-dim)', marginLeft: 'auto' }} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  displayValue,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span
          className="text-xs"
          style={{ color: 'var(--color-text-dim)' }}
        >
          {label}
        </span>
        <span
          className="text-xs font-mono"
          style={{ color: 'var(--color-cyan)', fontFamily: 'var(--font-display)' }}
        >
          {displayValue}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  );
}
