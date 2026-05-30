import { useState } from "react";
import { useFractalStore } from "@/store/useFractalStore";
import { colorSchemes } from "@/utils/colorSchemes";
import {
  Play,
  Pause,
  RotateCcw,
  Palette,
  Target,
  Settings,
  ChevronUp,
  ChevronDown,
  Crosshair,
  Gauge,
} from "lucide-react";

export default function ControlPanel() {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const isPaused = useFractalStore((state) => state.isPaused);
  const isAutoRoaming = useFractalStore((state) => state.isAutoRoaming);
  const autoRoamSpeed = useFractalStore((state) => state.autoRoamSpeed);
  const showCrosshair = useFractalStore((state) => state.showCrosshair);
  const renderQuality = useFractalStore((state) => state.renderQuality);
  const colorScheme = useFractalStore((state) => state.colorScheme);
  const zoomSpeed = useFractalStore((state) => state.zoomSpeed);
  const animation = useFractalStore((state) => state.animation);

  const setPaused = useFractalStore((state) => state.setPaused);
  const setAutoRoaming = useFractalStore((state) => state.setAutoRoaming);
  const setAutoRoamSpeed = useFractalStore((state) => state.setAutoRoamSpeed);
  const setShowCrosshair = useFractalStore((state) => state.setShowCrosshair);
  const setRenderQuality = useFractalStore((state) => state.setRenderQuality);
  const setColorScheme = useFractalStore((state) => state.setColorScheme);
  const setZoomSpeed = useFractalStore((state) => state.setZoomSpeed);
  const resetViewport = useFractalStore((state) => state.resetViewport);
  const stopAnimation = useFractalStore((state) => state.stopAnimation);

  const handleReset = () => {
    stopAnimation();
    resetViewport();
  };

  const handleAutoRoamToggle = () => {
    if (isAutoRoaming) {
      stopAnimation();
    }
    setAutoRoaming(!isAutoRoaming);
  };

  const QualityIcon = Gauge;

  return (
    <div className="absolute bottom-4 right-4 z-10">
      <div className="backdrop-blur-xl bg-black/40 rounded-xl border border-white/10 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-1 p-2">
          <button
            onClick={() => setPaused(!isPaused)}
            className={`p-2.5 rounded-lg transition-all duration-200 ${
              isPaused
                ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
            }`}
            title={isPaused ? "继续" : "暂停"}
          >
            {isPaused ? <Play size={18} /> : <Pause size={18} />}
          </button>

          <button
            onClick={handleReset}
            className="p-2.5 rounded-lg bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-all duration-200"
            title="重置视图"
          >
            <RotateCcw size={18} />
          </button>

          <button
            onClick={handleAutoRoamToggle}
            className={`p-2.5 rounded-lg transition-all duration-200 ${
              isAutoRoaming
                ? "bg-purple-500/30 text-purple-300 animate-pulse"
                : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
            }`}
            title={isAutoRoaming ? "停止自动漫游" : "开始自动漫游"}
          >
            <Target size={18} />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowColorPicker(!showColorPicker)}
              className={`p-2.5 rounded-lg transition-all duration-200 ${
                showColorPicker
                  ? "bg-amber-500/30 text-amber-300"
                  : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
              }`}
              title="色彩方案"
            >
              <Palette size={18} />
            </button>

            {showColorPicker && (
              <div className="absolute bottom-full mb-2 right-0 bg-black/80 backdrop-blur-xl rounded-lg p-2 border border-white/10 min-w-[160px]">
                <div className="text-white/60 text-xs px-2 py-1 mb-1">色彩方案</div>
                {colorSchemes.map((scheme) => (
                  <button
                    key={scheme.name}
                    onClick={() => {
                      setColorScheme(scheme.name);
                      setShowColorPicker(false);
                    }}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-left text-sm transition-colors ${
                      colorScheme.name === scheme.name
                        ? "bg-white/20 text-white"
                        : "text-white/60 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <div className="flex gap-0.5">
                      {scheme.colors.slice(1, 5).map((color, i) => (
                        <div
                          key={i}
                          className="w-3 h-3 rounded-full"
                          style={{
                            backgroundColor: `rgb(${color[0]}, ${color[1]}, ${color[2]})`,
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-xs">{scheme.name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2.5 rounded-lg bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-all duration-200 ml-1"
            title={isExpanded ? "收起设置" : "展开设置"}
          >
            {isExpanded ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
          </button>
        </div>

        {isExpanded && (
          <div className="border-t border-white/10 p-3 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-white/60">
                  <Settings size={12} />
                  <span>渲染质量</span>
                </div>
                <span className="text-white/80 font-mono">
                  {Math.round(renderQuality * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.3"
                max="1"
                step="0.1"
                value={renderQuality}
                onChange={(e) => setRenderQuality(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-white/60">
                  <Gauge size={12} />
                  <span>缩放速度</span>
                </div>
                <span className="text-white/80 font-mono">
                  {zoomSpeed.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min="1.1"
                max="3"
                step="0.1"
                value={zoomSpeed}
                onChange={(e) => setZoomSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 text-white/60">
                  <Target size={12} />
                  <span>漫游速度</span>
                </div>
                <span className="text-white/80 font-mono">
                  {autoRoamSpeed.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={autoRoamSpeed}
                onChange={(e) => setAutoRoamSpeed(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-1.5 text-xs text-white/60">
                <Crosshair size={12} />
                <span>显示准星</span>
              </div>
              <button
                onClick={() => setShowCrosshair(!showCrosshair)}
                className={`w-10 h-5 rounded-full transition-all duration-200 ${
                  showCrosshair ? "bg-cyan-500" : "bg-white/20"
                }`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
                    showCrosshair ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          </div>
        )}

        {animation.isAnimating && (
          <div className="border-t border-white/10 p-2 bg-gradient-to-r from-purple-500/20 to-cyan-500/20">
            <div className="flex items-center gap-2 text-xs text-white/70">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>动画进行中...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
