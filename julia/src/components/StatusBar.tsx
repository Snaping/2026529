import { useJuliaStore } from '@/store/useJuliaStore';

interface StatusBarProps {
  fps: number;
}

export function StatusBar({ fps }: StatusBarProps) {
  const { centerX, centerY, zoom, maxIterations } = useJuliaStore();

  return (
    <div className="fixed bottom-0 left-0 right-0 h-10 bg-black/70 backdrop-blur-md border-t border-cyan-500/20 z-30 flex items-center px-4">
      <div className="flex items-center gap-6 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="text-cyan-400">坐标:</span>
          <span className="text-gray-300">
            ({centerX.toFixed(6)}, {centerY.toFixed(6)})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-cyan-400">缩放:</span>
          <span className="text-gray-300">{zoom.toFixed(2)}x</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-cyan-400">迭代:</span>
          <span className="text-gray-300">{maxIterations}</span>
        </div>
      </div>
      <div className="ml-auto flex items-center gap-2 text-xs font-mono">
        <span className="text-cyan-400">FPS:</span>
        <span className={fps >= 30 ? 'text-green-400' : fps >= 15 ? 'text-yellow-400' : 'text-red-400'}>
          {fps}
        </span>
      </div>
    </div>
  );
}
