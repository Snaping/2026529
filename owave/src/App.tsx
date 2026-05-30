import { useEffect, useState, useCallback } from 'react';
import { OceanScene, useSimulationEngine } from './components/OceanScene';
import { ControlPanel } from './components/ControlPanel';
import { InfoPanel } from './components/InfoPanel';
import { useSimulationStore } from './store/simulationStore';

function App() {
  const { solver, crustSimulator } = useSimulationEngine();
  const { triggerEarthquake, reset: storeReset } = useSimulationStore();
  const [resetRequest, setResetRequest] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      triggerEarthquake();
    }, 1500);
    return () => clearTimeout(timer);
  }, [triggerEarthquake]);

  const handleResetHandled = useCallback(() => {
    setResetRequest(false);
    storeReset();
    setTimeout(() => {
      triggerEarthquake();
    }, 500);
  }, [storeReset, triggerEarthquake]);

  const handleReset = () => {
    setResetRequest(true);
  };

  return (
    <div className="w-full h-screen bg-slate-950 relative overflow-hidden">
      <div className="absolute inset-0">
        <OceanScene
          solver={solver}
          crustSimulator={crustSimulator}
          resetRequest={resetRequest}
          onResetHandled={handleResetHandled}
        />
      </div>

      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <div className="bg-slate-900/80 backdrop-blur-md rounded-xl px-6 py-3 border border-slate-700/50">
          <h1 className="text-xl font-bold text-white flex items-center gap-3">
            <span className="text-3xl">🌊</span>
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              海啸传播模拟
            </span>
            <span className="text-sm font-normal text-slate-400">
              浅水波方程数值求解
            </span>
          </h1>
        </div>
      </div>

      <InfoPanel />
      <ControlPanel onReset={handleReset} />

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10">
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-lg px-4 py-2 text-xs text-slate-400 border border-slate-700/30">
          <span className="text-cyan-400">浅水波方程</span> · 
          有限差分法 · 
          <span className="text-orange-400"> 地壳运动</span> · 
          <span className="text-yellow-400"> 能量传递可视化</span>
        </div>
      </div>
    </div>
  );
}

export default App;
