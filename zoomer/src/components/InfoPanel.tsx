import { useFractalStore } from "@/store/useFractalStore";
import { Activity, Maximize2, Layers, Hash } from "lucide-react";

export default function InfoPanel() {
  const viewport = useFractalStore((state) => state.viewport);
  const fps = useFractalStore((state) => state.fps);
  const colorScheme = useFractalStore((state) => state.colorScheme);

  const formatZoom = (zoom: number): string => {
    if (zoom >= 1e9) return `${(zoom / 1e9).toFixed(2)}B×`;
    if (zoom >= 1e6) return `${(zoom / 1e6).toFixed(2)}M×`;
    if (zoom >= 1e3) return `${(zoom / 1e3).toFixed(2)}K×`;
    return `${zoom.toFixed(2)}×`;
  };

  const getFPSColor = (fps: number): string => {
    if (fps >= 50) return "text-green-400";
    if (fps >= 30) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="absolute top-4 left-4 z-10">
      <div className="backdrop-blur-xl bg-black/40 rounded-xl p-4 border border-white/10 shadow-2xl min-w-[280px]">
        <h2 className="text-white/90 text-lg font-semibold mb-3 tracking-tight">
          曼德博集缩放器
        </h2>
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/60">
              <Activity size={14} />
              <span>FPS</span>
            </div>
            <span className={`font-mono font-semibold ${getFPSColor(fps)}`}>
              {fps}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/60">
              <Maximize2 size={14} />
              <span>缩放</span>
            </div>
            <span className="font-mono font-semibold text-cyan-400">
              {formatZoom(viewport.zoom)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/60">
              <Layers size={14} />
              <span>迭代</span>
            </div>
            <span className="font-mono font-semibold text-purple-400">
              {viewport.iterationCount}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/60">
              <Hash size={14} />
              <span>配色</span>
            </div>
            <span className="font-mono text-sm text-amber-400">
              {colorScheme.name}
            </span>
          </div>

          <div className="border-t border-white/10 my-3 pt-3">
            <div className="text-white/60 text-xs mb-2">坐标位置</div>
            <div className="font-mono text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-white/50">X:</span>
                <span className="text-white/80">
                  {viewport.centerX.toExponential(8)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">Y:</span>
                <span className="text-white/80">
                  {viewport.centerY.toExponential(8)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-white/10">
          <div className="text-white/40 text-xs leading-relaxed">
            <p>🖱️ 滚轮缩放 · 拖拽平移 · 点击深度缩放</p>
          </div>
        </div>
      </div>
    </div>
  );
}
