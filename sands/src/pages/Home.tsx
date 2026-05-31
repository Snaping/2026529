import React from 'react';
import { Mountain, Leaf, Sun, Info } from 'lucide-react';
import { useSimulation } from '../hooks/useSimulation';
import { SandboxCanvas } from '../components/SandboxCanvas';
import { ControlPanel } from '../components/ControlPanel';
import { StatsPanel } from '../components/StatsPanel';
import { ChartPanel } from '../components/ChartPanel';
import { ScenarioSelector } from '../components/ScenarioSelector';
import { Legend } from '../components/Legend';

const Home: React.FC = () => {
  const simulation = useSimulation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
      <header className="bg-gradient-to-r from-amber-800 via-amber-700 to-orange-700 text-white shadow-xl">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Mountain size={36} className="text-amber-200" />
                <Leaf size={18} className="text-green-400 absolute -bottom-1 -right-1" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight" style={{ fontFamily: '"Noto Serif SC", serif' }}>
                  沙漠化进程模拟沙盘
                </h1>
                <p className="text-amber-200 text-sm">
                  中国西部沙漠绿化推演系统 · 元胞自动机模型
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 text-amber-100 text-sm">
                <Sun size={16} className="animate-pulse text-yellow-300" />
                <span>模拟进行中</span>
              </div>
              <div className="h-8 w-px bg-amber-600/50" />
              <div className="text-right">
                <p className="text-xs text-amber-300">当前场景</p>
                <p className="font-bold">{simulation.currentScenario.name}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1800px] mx-auto px-4 py-6">
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4 mb-6 border border-emerald-200 shadow-sm">
          <div className="flex items-start gap-3">
            <Info size={20} className="text-emerald-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-emerald-800">
              <p className="font-medium mb-1">使用说明</p>
              <p className="text-emerald-700">
                选择初始场景，调节环境参数和绿化策略，点击「开始」观察沙漠化与绿化的动态演变过程。
                在图例中选择地形类型可在画布上手动绘制。悬停在单元格上查看详细生态数据。
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 lg:col-span-3 space-y-4 overflow-y-auto max-h-[calc(100vh-220px)] pr-2">
            <ScenarioSelector
              currentScenario={simulation.currentScenario}
              onScenarioChange={simulation.setCurrentScenario}
            />
            <ControlPanel
              isRunning={simulation.isRunning}
              onStart={simulation.start}
              onPause={simulation.pause}
              onStep={simulation.step}
              onReset={simulation.reset}
              speed={simulation.speed}
              onSpeedChange={simulation.setSpeed}
              params={simulation.params}
              onParamsChange={simulation.setParams}
              strategy={simulation.strategy}
              onStrategyChange={simulation.setStrategy}
            />
          </div>

          <div className="col-span-12 lg:col-span-6">
            <div className="h-[calc(100vh-220px)]">
              <SandboxCanvas
                getGrid={simulation.getGrid}
                getSize={simulation.getSize}
                isRunning={simulation.isRunning}
                hoveredCell={simulation.hoveredCell}
                setHoveredCell={simulation.setHoveredCell}
                brushState={simulation.brushState}
                setCellState={simulation.setCellState}
              />
            </div>
            <div className="mt-4">
              <Legend
                brushState={simulation.brushState}
                setBrushState={simulation.setBrushState}
              />
            </div>
          </div>

          <div className="col-span-12 lg:col-span-3 space-y-4 overflow-y-auto max-h-[calc(100vh-220px)] pr-2">
            <StatsPanel
              stats={simulation.stats}
              history={simulation.history}
            />
            <ChartPanel history={simulation.history} />
          </div>
        </div>
      </div>

      <footer className="mt-8 py-6 border-t border-amber-200 bg-amber-50/50">
        <div className="max-w-[1800px] mx-auto px-6 text-center text-sm text-amber-700">
          <p className="mb-1">
            🌱 沙漠化进程模拟系统 · 基于元胞自动机的生态演化模型
          </p>
          <p className="text-amber-600 text-xs">
            模拟参数仅供科普教育参考，实际情况请以专业研究为准
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
