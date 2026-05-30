import { useEffect } from 'react';
import { useSimulationStore } from './store/useSimulationStore';
import { SimulationCanvas } from './components/SimulationCanvas';
import { ControlPanel } from './components/ControlPanel';
import { ParameterPanel } from './components/ParameterPanel';
import { SceneSelector } from './components/SceneSelector';
import { StatsPanel } from './components/StatsPanel';
import { TrafficCone } from 'lucide-react';

function App() {
  const {
    isPlaying, config, stepSimulation, initializeSimulation,
    currentScene, roads, intersections, buildings,
    crosswalks, trafficLights, pedestrians,
    canvasWidth, canvasHeight,
  } = useSimulationStore();

  useEffect(() => {
    initializeSimulation();
  }, [initializeSimulation]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      stepSimulation();
    }, 1000 / config.animationSpeed);
    return () => clearInterval(interval);
  }, [isPlaying, config.animationSpeed, stepSimulation]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent pointer-events-none" />

      <header className="relative z-10 border-b border-gray-800/50 bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
                <TrafficCone className="text-white" size={22} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">交通流 NS 模型模拟器</h1>
                <p className="text-sm text-gray-400">Nagel-Schreckenberg 元胞自动机交通流模型</p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2 text-sm text-gray-400">
              <span className="px-3 py-1 bg-gray-800 rounded-full border border-gray-700">元胞自动机</span>
              <span className="px-3 py-1 bg-gray-800 rounded-full border border-gray-700">交通模拟</span>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-4">
            <ControlPanel />
            <SceneSelector />
            <ParameterPanel />
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="bg-gray-800/30 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-700/50">
              <div className="flex items-center justify-center overflow-auto">
                <SimulationCanvas
                  width={canvasWidth}
                  height={canvasHeight}
                  roads={roads}
                  intersections={intersections}
                  buildings={buildings}
                  crosswalks={crosswalks}
                  trafficLights={trafficLights}
                  pedestrians={pedestrians}
                  sceneType={currentScene}
                />
              </div>
            </div>

            <StatsPanel />

            <div className="bg-gray-800/30 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-3">NS 模型算法说明</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-green-500/20 text-green-400 rounded flex items-center justify-center text-xs font-bold flex-shrink-0">1</span>
                    <div>
                      <div className="text-white font-medium">加速</div>
                      <div className="text-gray-400">若 v &lt; v_max，则 v = v + 1</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-red-500/20 text-red-400 rounded flex items-center justify-center text-xs font-bold flex-shrink-0">2</span>
                    <div>
                      <div className="text-white font-medium">安全减速</div>
                      <div className="text-gray-400">若 gap ≤ v，则 v = gap - 1</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-yellow-500/20 text-yellow-400 rounded flex items-center justify-center text-xs font-bold flex-shrink-0">3</span>
                    <div>
                      <div className="text-white font-medium">随机减速</div>
                      <div className="text-gray-400">以概率 p，若 v &gt; 0 则 v = v - 1</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="w-6 h-6 bg-blue-500/20 text-blue-400 rounded flex items-center justify-center text-xs font-bold flex-shrink-0">4</span>
                    <div>
                      <div className="text-white font-medium">位置更新</div>
                      <div className="text-gray-400">x = x + v</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-gray-700">
                <h4 className="text-sm font-medium text-white mb-2">场景说明</h4>
                <ul className="text-xs text-gray-400 space-y-1">
                  <li>• <span className="text-orange-400">单车道环路</span>：环形道路模拟幽灵堵塞现象，观察无瓶颈时的自发拥堵</li>
                  <li>• <span className="text-orange-400">双向车道</span>：双向环形道路，观察不同方向车流的互动</li>
                  <li>• <span className="text-orange-400">十字路口</span>：红绿灯控制的交叉路口，观察行人过街和车辆排队</li>
                  <li>• <span className="text-orange-400">城市街区</span>：多路口网格道路，观察智能调度对整体交通流的优化</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-gray-800/50 mt-8">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <p className="text-center text-sm text-gray-500">交通流 NS 模型模拟器 - 基于元胞自动机的交通流仿真系统</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
