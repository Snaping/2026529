
import { Scene3D } from '@/components/Scene3D/Scene3D';
import { ControlPanel } from '@/components/ControlPanel';
import { InfoPanel } from '@/components/InfoPanel';

export default function Home() {
  return (
    <div className="w-full h-screen relative overflow-hidden bg-[#0a0a1a]">
      <div className="absolute inset-0">
        <Scene3D />
      </div>

      <div className="absolute top-4 left-4 z-40">
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
          引力波可视化
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          双黑洞绕转的时空涟漪模拟
        </p>
      </div>

      <ControlPanel />
      <InfoPanel />

      <div className="absolute bottom-4 right-4 z-40 text-xs text-slate-500">
        基于 Three.js + React Three Fiber 构建
      </div>
    </div>
  );
}
