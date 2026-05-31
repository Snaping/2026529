import { useAtmosphereStore } from "@/store/useAtmosphereStore";
import { Play, Pause, RotateCcw, Gauge, Maximize2, Minimize2 } from "lucide-react";
import { useState } from "react";

export function ControlBar() {
  const { isPlaying, speed, togglePlay, setSpeed, reset } = useAtmosphereStore();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const speeds = [0.5, 1, 1.5, 2, 3];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
      <div className="bg-space-800/90 backdrop-blur-xl px-6 py-4 rounded-2xl border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <button
            onClick={togglePlay}
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 ${
              isPlaying
                ? "bg-gradient-to-br from-temp-curve to-cyan-500 text-white shadow-lg shadow-temp-curve/30"
                : "bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/30"
            }`}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-1" />
            )}
          </button>

          <div className="h-8 w-px bg-white/20" />

          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-white/50" />
            <span className="text-sm text-white/50 mr-2">速度</span>
            <div className="flex gap-1">
              {speeds.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    speed === s
                      ? "bg-temp-curve text-space-900 font-bold shadow-lg shadow-temp-curve/30"
                      : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          <div className="h-8 w-px bg-white/20" />

          <button
            onClick={reset}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all duration-200 hover:rotate-180"
            title="重置动画"
          >
            <RotateCcw className="w-4 h-4 text-white/70" />
          </button>

          <button
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all duration-200"
            title="全屏"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-white/70" />
            ) : (
              <Maximize2 className="w-4 h-4 text-white/70" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
