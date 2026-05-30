import SimulationCanvas from '@/components/SimulationCanvas';
import ControlPanel from '@/components/ControlPanel';
import DataDashboard from '@/components/DataDashboard';
import SciencePanel from '@/components/SciencePanel';
import { useSimulationStore } from '@/store/simulationStore';
import { BookOpen } from 'lucide-react';

export default function Home() {
  const { isScienceOpen, setScienceOpen } = useSimulationStore();

  return (
    <div className="relative w-full h-full bg-cosmos-bg overflow-hidden">
      <SimulationCanvas />

      <ControlPanel />
      <DataDashboard />

      {isScienceOpen && <SciencePanel />}

      {!isScienceOpen && (
        <button
          onClick={() => setScienceOpen(true)}
          className="fixed left-4 top-4 glass-button px-3 py-2 flex items-center gap-2 z-20 text-xs"
        >
          <BookOpen size={14} />
          <span className="font-exo">科学普及</span>
        </button>
      )}

      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <h1 className="font-orbitron text-lg tracking-[0.3em] text-particle-cyan/60 font-light">
          DARK MATTER HALO
        </h1>
        <p className="text-center text-[10px] text-gray-600 font-exo tracking-wider mt-0.5">
          N体引力聚集模拟
        </p>
      </div>

      <div className="fixed bottom-4 right-4 z-10 pointer-events-none">
        <p className="text-[9px] text-gray-700 font-exo">
          鼠标拖拽交互 · 参数实时调节
        </p>
      </div>
    </div>
  );
}
