import { SimulationCanvas } from '../components/SimulationCanvas';
import { ControlPanel } from '../components/ControlPanel';
import { InfoPanel } from '../components/InfoPanel';

export default function Home() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050a14]">
      <div className="absolute top-4 left-4 z-10">
        <div className="bg-black/60 backdrop-blur-md rounded-2xl px-5 py-3 border border-white/10 shadow-2xl">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="text-2xl">🌌</span>
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              拉格朗日点模拟
            </span>
          </h1>
          <p className="text-white/50 text-xs mt-0.5">
            地月系统平动点可视化 · Lagrange Points Simulation
          </p>
        </div>
      </div>

      <SimulationCanvas />
      <ControlPanel />
      <InfoPanel />
    </div>
  );
}
