import { Play, Pause, RotateCcw, Zap, Eye, EyeOff, Grid3X3 } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

interface ControlPanelProps {
  onReset: () => void;
}

export function ControlPanel({ onReset }: ControlPanelProps) {
  const {
    isPaused,
    showEnergyOverlay,
    showWireframe,
    params,
    earthquakeParams,
    cameraMode,
    setPaused,
    setShowEnergyOverlay,
    setShowWireframe,
    setCameraMode,
    updateParams,
    updateEarthquakeParams,
    triggerEarthquake,
  } = useSimulationStore();

  return (
    <div className="absolute right-4 top-4 w-80 bg-slate-900/80 backdrop-blur-md rounded-xl p-4 text-white shadow-2xl border border-slate-700/50 max-h-[calc(100vh-32px)] overflow-y-auto">
      <h2 className="text-lg font-bold mb-4 text-cyan-400 flex items-center gap-2">
        <span className="text-2xl">🌊</span>
        海啸模拟控制台
      </h2>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setPaused(!isPaused)}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-cyan-600 hover:bg-cyan-500 rounded-lg transition-colors font-medium"
        >
          {isPaused ? <Play size={18} /> : <Pause size={18} />}
          {isPaused ? '继续' : '暂停'}
        </button>
        <button
          onClick={onReset}
          className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          title="重置模拟"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      <div className="mb-4">
        <button
          onClick={triggerEarthquake}
          className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 rounded-lg transition-all font-bold shadow-lg hover:shadow-orange-500/30"
        >
          <Zap size={20} className="animate-pulse" />
          触发海底地震
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-300 mb-2">显示选项</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowEnergyOverlay(!showEnergyOverlay)}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg text-sm transition-colors ${
                showEnergyOverlay
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {showEnergyOverlay ? <Eye size={14} /> : <EyeOff size={14} />}
              能量场
            </button>
            <button
              onClick={() => setShowWireframe(!showWireframe)}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg text-sm transition-colors ${
                showWireframe
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              <Grid3X3 size={14} />
              网格线
            </button>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-300 mb-2">相机视角</h3>
          <div className="flex gap-2">
            {(['orbit', 'top', 'side'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setCameraMode(mode)}
                className={`flex-1 py-1.5 px-3 rounded-lg text-sm transition-colors ${
                  cameraMode === mode
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {mode === 'orbit' ? '自由' : mode === 'top' ? '俯视' : '侧视'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-300 mb-2">物理参数</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>时间缩放</span>
                <span>{params.timeScale.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={params.timeScale}
                onChange={(e) => updateParams({ timeScale: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>阻尼系数</span>
                <span>{params.damping.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.1"
                step="0.005"
                value={params.damping}
                onChange={(e) => updateParams({ damping: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>重力加速度</span>
                <span>{params.gravity.toFixed(1)} m/s²</span>
              </div>
              <input
                type="range"
                min="1"
                max="20"
                step="0.5"
                value={params.gravity}
                onChange={(e) => updateParams({ gravity: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-300 mb-2">地震参数</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>震级</span>
                <span>M {earthquakeParams.magnitude.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="6"
                max="9.5"
                step="0.1"
                value={earthquakeParams.magnitude}
                onChange={(e) => updateEarthquakeParams({ magnitude: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>影响半径</span>
                <span>{earthquakeParams.radius} 格</span>
              </div>
              <input
                type="range"
                min="10"
                max="50"
                step="1"
                value={earthquakeParams.radius}
                onChange={(e) => updateEarthquakeParams({ radius: parseInt(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>持续时间</span>
                <span>{earthquakeParams.duration.toFixed(1)} s</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={earthquakeParams.duration}
                onChange={(e) => updateEarthquakeParams({ duration: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
