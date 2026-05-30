import { FluidScene } from '@/components/FluidScene';
import { ControlPanel } from '@/components/ControlPanel';
import { AnalysisPanel } from '@/components/AnalysisPanel';
import { StatusBar } from '@/components/StatusBar';

const Home = () => {
  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-950">
      <div className="absolute inset-0">
        <FluidScene />
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="pointer-events-auto">
          <ControlPanel />
        </div>
        <div className="pointer-events-auto">
          <AnalysisPanel />
        </div>
        <div className="pointer-events-auto">
          <StatusBar />
        </div>
      </div>

      <div className="absolute top-4 left-1/2 -translate-x-1/2 text-center pointer-events-none">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 drop-shadow-lg">
          流体力学模拟系统
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          基于光滑粒子流体动力学(SPH)的实时物理模拟
        </p>
      </div>
    </div>
  );
};

export default Home;
