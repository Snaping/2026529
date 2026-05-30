import { Suspense, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import WindTurbineScene from '@/components/WindTurbineScene';
import ControlPanel from '@/components/ControlPanel';
import ForceAnalysis from '@/components/ForceAnalysis';
import DataDashboard from '@/components/DataDashboard';
import EnergyFlow from '@/components/EnergyFlow';
import { useSimulationStore } from '@/store/simulationStore';
import { BookOpen, Play, Pause, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function LoadingFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-[#0a1628]">
      <div className="text-[#00E5CC] text-sm animate-pulse">加载3D场景...</div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const isRunning = useSimulationStore((s) => s.isRunning);
  const setIsRunning = useSimulationStore((s) => s.setIsRunning);

  const handleToggleKnowledge = useCallback(() => {
    navigate('/knowledge');
  }, [navigate]);

  return (
    <div className="h-screen w-screen bg-[#0a1628] flex flex-col overflow-hidden">
      <header className="h-12 flex items-center justify-between px-4 border-b border-[#1a2a40] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-[#00E5CC]/20 flex items-center justify-center">
            <RotateCcw size={14} className="text-[#00E5CC]" />
          </div>
          <h1 className="text-sm font-bold text-[#E8F0FE] tracking-wide">
            BEM气动仿真平台
          </h1>
          <span className="text-[10px] text-[#556677] ml-2">Blade Element Momentum Theory</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isRunning
                ? 'bg-[#FF6B35]/15 text-[#FF6B35] border border-[#FF6B35]/30 hover:bg-[#FF6B35]/25'
                : 'bg-[#00E5CC]/15 text-[#00E5CC] border border-[#00E5CC]/30 hover:bg-[#00E5CC]/25'
            }`}
          >
            {isRunning ? <Pause size={12} /> : <Play size={12} />}
            {isRunning ? '暂停' : '运行'}
          </button>
          <button
            onClick={handleToggleKnowledge}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0d1f35] text-[#8899aa] border border-[#1a2a40] hover:bg-[#1a2a40] hover:text-[#E8F0FE] transition-all"
          >
            <BookOpen size={12} />
            知识点
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-[7] relative">
          <Suspense fallback={<LoadingFallback />}>
            <Canvas
              gl={{ antialias: true, alpha: false }}
              dpr={[1, 2]}
              className="w-full h-full"
            >
              <PerspectiveCamera makeDefault position={[50, 50, 50]} fov={50} />
              <OrbitControls
                target={[0, 40, 0]}
                maxPolarAngle={Math.PI * 0.85}
                minDistance={20}
                maxDistance={150}
                enableDamping
                dampingFactor={0.05}
              />
              <WindTurbineScene />
              <EffectComposer>
                <Bloom luminanceThreshold={0.6} luminanceSmoothing={0.9} intensity={0.4} />
                <Vignette eskil={false} offset={0.1} darkness={0.6} />
              </EffectComposer>
            </Canvas>
          </Suspense>
          <div className="absolute bottom-0 left-0 right-0 h-40 p-2">
            <EnergyFlow />
          </div>
          <div className="absolute top-3 left-3 bg-[#0a1628]/70 backdrop-blur-sm rounded-lg px-3 py-1.5 border border-[#1a2a40]">
            <span className="text-[10px] text-[#8899aa]">拖拽旋转视角 · 滚轮缩放</span>
          </div>
        </div>

        <div className="flex-[3] flex flex-col gap-2 p-2 overflow-y-auto border-l border-[#1a2a40]">
          <div className="min-h-0" style={{ flex: 1 }}>
            <ControlPanel />
          </div>
          <div className="min-h-0" style={{ flex: 1 }}>
            <ForceAnalysis />
          </div>
          <div className="min-h-0" style={{ flex: 1 }}>
            <DataDashboard />
          </div>
        </div>
      </div>
    </div>
  );
}
