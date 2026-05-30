
import { Play, Pause, RotateCcw, Settings, X } from 'lucide-react';
import { useState } from 'react';
import { useSimulationStore } from '@/store/simulationStore';
import { WaveformChart } from './WaveformChart';

export function ControlPanel() {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showSettings, setShowSettings] = useState(false);

  const {
    isPlaying,
    timeScale,
    blackHoleMass1,
    blackHoleMass2,
    separation,
    showGrid,
    showOrbit,
    showDetector,
    detectorDistance,
    waveAmplitude,
    togglePlay,
    setTimeScale,
    setBlackHoleMass1,
    setBlackHoleMass2,
    setSeparation,
    setShowGrid,
    setShowOrbit,
    setShowDetector,
    setDetectorDistance,
    setWaveAmplitude,
    reset
  } = useSimulationStore();

  const presets = [
    { name: '轻型双黑洞', mass1: 10, mass2: 8, separation: 20 },
    { name: '重型双黑洞', mass1: 50, mass2: 40, separation: 15 },
    { name: '等质量黑洞', mass1: 30, mass2: 30, separation: 18 },
    { name: '极端质量比', mass1: 60, mass2: 10, separation: 25 }
  ];

  const applyPreset = (preset: typeof presets[0]) => {
    setBlackHoleMass1(preset.mass1);
    setBlackHoleMass2(preset.mass2);
    setSeparation(preset.separation);
    reset();
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="fixed top-4 right-4 z-50 p-3 bg-slate-900/80 backdrop-blur-md rounded-lg border border-cyan-500/30 text-cyan-400 hover:bg-slate-800/80 transition-all"
      >
        <Settings size={24} />
      </button>
    );
  }

  return (
    <div className="fixed top-4 right-4 z-50 w-96 bg-slate-900/90 backdrop-blur-xl rounded-xl border border-cyan-500/30 shadow-2xl shadow-cyan-500/10 overflow-hidden">
      <div className="p-4 border-b border-cyan-500/20 flex items-center justify-between">
        <h2 className="text-lg font-bold text-cyan-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          引力波模拟控制台
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-lg transition-colors ${showSettings ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:text-cyan-400'}`}
          >
            <Settings size={18} />
          </button>
          <button
            onClick={() => setIsExpanded(false)}
            className="p-2 text-slate-400 hover:text-cyan-400 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
        <div className="flex gap-2">
          <button
            onClick={togglePlay}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-semibold transition-all ${isPlaying ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30 hover:bg-orange-500/30' : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30'}`}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            {isPlaying ? '暂停' : '播放'}
          </button>
          <button
            onClick={reset}
            className="p-3 bg-slate-700/50 text-slate-300 rounded-lg border border-slate-600/30 hover:bg-slate-700 transition-colors"
          >
            <RotateCcw size={20} />
          </button>
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-2">时间倍速: {timeScale.toFixed(1)}x</label>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={timeScale}
            onChange={(e) => setTimeScale(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>

        <WaveformChart />

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-cyan-400 flex items-center gap-2">
            <span className="w-1 h-4 bg-cyan-400 rounded" />
            预设场景
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {presets.map((preset, i) => (
              <button
                key={i}
                onClick={() => applyPreset(preset)}
                className="p-2 text-xs bg-slate-800/50 text-slate-300 rounded-lg border border-slate-600/30 hover:bg-cyan-500/10 hover:border-cyan-500/30 hover:text-cyan-400 transition-all"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {showSettings && (
          <>
            <div className="space-y-3 pt-2 border-t border-slate-700/50">
              <h3 className="text-sm font-semibold text-purple-400 flex items-center gap-2">
                <span className="w-1 h-4 bg-purple-400 rounded" />
                黑洞参数
              </h3>

              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  黑洞 A 质量: <span className="text-purple-400">{blackHoleMass1} M☉</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={blackHoleMass1}
                  onChange={(e) => setBlackHoleMass1(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  黑洞 B 质量: <span className="text-cyan-400">{blackHoleMass2} M☉</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={blackHoleMass2}
                  onChange={(e) => setBlackHoleMass2(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  轨道间距: <span className="text-slate-300">{separation} 单位</span>
                </label>
                <input
                  type="range"
                  min="5"
                  max="40"
                  value={separation}
                  onChange={(e) => setSeparation(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-slate-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  波纹强度: <span className="text-cyan-400">{waveAmplitude.toFixed(2)}</span>
                </label>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={waveAmplitude}
                  onChange={(e) => setWaveAmplitude(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-700/50">
              <h3 className="text-sm font-semibold text-green-400 flex items-center gap-2">
                <span className="w-1 h-4 bg-green-400 rounded" />
                显示选项
              </h3>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm text-slate-300">时空网格</span>
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  className="w-5 h-5 accent-cyan-500"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm text-slate-300">轨道显示</span>
                <input
                  type="checkbox"
                  checked={showOrbit}
                  onChange={(e) => setShowOrbit(e.target.checked)}
                  className="w-5 h-5 accent-cyan-500"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-sm text-slate-300">探测器</span>
                <input
                  type="checkbox"
                  checked={showDetector}
                  onChange={(e) => setShowDetector(e.target.checked)}
                  className="w-5 h-5 accent-green-500"
                />
              </label>

              {showDetector && (
                <div>
                  <label className="block text-sm text-slate-400 mb-1">
                    探测器距离: {detectorDistance} 单位
                  </label>
                  <input
                    type="range"
                    min="30"
                    max="150"
                    value={detectorDistance}
                    onChange={(e) => setDetectorDistance(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
