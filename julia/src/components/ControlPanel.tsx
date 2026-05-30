import { useJuliaStore } from '@/store/useJuliaStore';
import { colorMaps } from '@/utils/colorMaps';
import { juliaPresets } from '@/utils/presets';
import { X, Settings, Play, Pause, RotateCcw } from 'lucide-react';

export function ControlPanel() {
  const {
    cRe,
    cIm,
    maxIterations,
    colorMap,
    isAnimating,
    isPanelOpen,
    setCRe,
    setCIm,
    setMaxIterations,
    setColorMap,
    setIsAnimating,
    setIsPanelOpen,
    loadPreset,
    resetView,
  } = useJuliaStore();

  if (!isPanelOpen) {
    return (
      <button
        onClick={() => setIsPanelOpen(true)}
        className="fixed top-4 right-4 z-50 p-3 bg-black/60 backdrop-blur-md rounded-lg border border-cyan-500/30 text-cyan-400 hover:bg-black/80 hover:border-cyan-400/50 transition-all"
      >
        <Settings size={20} />
      </button>
    );
  }

  return (
    <div className="fixed top-0 right-0 h-full w-72 bg-black/80 backdrop-blur-lg border-l border-cyan-500/30 z-40 overflow-y-auto">
      <div className="p-4">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-cyan-400 font-bold text-lg tracking-wider">控制面板</h2>
          <button
            onClick={() => setIsPanelOpen(false)}
            className="p-1 text-gray-400 hover:text-cyan-400 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6">
          <div className="flex gap-2">
            <button
              onClick={() => setIsAnimating(!isAnimating)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg border transition-all ${
                isAnimating
                  ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400'
                  : 'bg-gray-800/50 border-gray-600/50 text-gray-400 hover:border-gray-500'
              }`}
            >
              {isAnimating ? <Pause size={16} /> : <Play size={16} />}
              {isAnimating ? '暂停' : '播放'}
            </button>
            <button
              onClick={resetView}
              className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg border bg-gray-800/50 border-gray-600/50 text-gray-400 hover:border-cyan-500/50 hover:text-cyan-400 transition-all"
            >
              <RotateCcw size={16} />
              重置
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="text-cyan-400 text-sm font-semibold border-b border-cyan-500/20 pb-2">
              复参数 C
            </h3>
            <div className="space-y-2">
              <div>
                <label className="text-gray-400 text-xs block mb-1">
                  实部 (Re): {cRe.toFixed(4)}
                </label>
                <input
                  type="range"
                  min="-2"
                  max="2"
                  step="0.001"
                  value={cRe}
                  onChange={(e) => setCRe(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">
                  虚部 (Im): {cIm.toFixed(4)}
                </label>
                <input
                  type="range"
                  min="-2"
                  max="2"
                  step="0.001"
                  value={cIm}
                  onChange={(e) => setCIm(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-cyan-400 text-sm font-semibold border-b border-cyan-500/20 pb-2">
              渲染质量
            </h3>
            <div>
              <label className="text-gray-400 text-xs block mb-1">
                最大迭代次数: {maxIterations}
              </label>
              <input
                type="range"
                min="50"
                max="1000"
                step="10"
                value={maxIterations}
                onChange={(e) => setMaxIterations(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-cyan-400 text-sm font-semibold border-b border-cyan-500/20 pb-2">
              颜色方案
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {colorMaps.map((cm) => (
                <button
                  key={cm.name}
                  onClick={() => setColorMap(cm)}
                  className={`p-2 rounded-lg text-xs transition-all ${
                    colorMap.name === cm.name
                      ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-400'
                      : 'bg-gray-800/50 border border-gray-600/50 text-gray-400 hover:border-gray-500'
                  }`}
                >
                  <div className="flex gap-0.5 mb-1 justify-center">
                    {cm.colors.slice(0, 4).map((color, i) => (
                      <div
                        key={i}
                        className="w-3 h-3 rounded-sm"
                        style={{
                          backgroundColor: `rgb(${color[0]}, ${color[1]}, ${color[2]})`,
                        }}
                      />
                    ))}
                  </div>
                  {cm.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-cyan-400 text-sm font-semibold border-b border-cyan-500/20 pb-2">
              预设分形
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {juliaPresets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => loadPreset(preset)}
                  className="w-full p-2 text-left rounded-lg bg-gray-800/50 border border-gray-600/50 text-gray-300 hover:border-cyan-500/50 hover:text-cyan-400 transition-all"
                >
                  <div className="font-medium text-sm">{preset.name}</div>
                  <div className="text-xs text-gray-500">{preset.description}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
