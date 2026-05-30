import { useState } from 'react';
import { useFEM } from '@/hooks/useFEM';
import { CanvasViewer } from '@/components/CanvasViewer';
import { ControlPanel } from '@/components/ControlPanel';
import { DataPanel } from '@/components/DataPanel';
import { AnimationControls } from '@/components/AnimationControls';

export default function Home() {
  const {
    params,
    updateParam,
    resetParams,
    structureType,
    setStructureType,
    result,
    fullResult,
    animationProgress,
    setAnimationProgress,
    isAnimating,
    setIsAnimating,
  } = useFEM();

  const [showMesh, setShowMesh] = useState(true);
  const [showNodes, setShowNodes] = useState(false);
  const [showOriginal, setShowOriginal] = useState(true);
  const [showStressContour, setShowStressContour] = useState(true);
  const [deflectionScale, setDeflectionScale] = useState(20);
  const [animationSpeed, setAnimationSpeed] = useState(1);

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-900 overflow-hidden">
      <header className="h-14 bg-slate-800 border-b border-slate-700 flex items-center px-6 justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">有限元分析演示系统</h1>
            <p className="text-xs text-slate-400">FEM Beam Analysis Demo</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            实时计算中
          </div>
          <button className="px-4 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-sm rounded-lg transition-colors">
            帮助
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-72 shrink-0 border-r border-slate-700 overflow-hidden">
          <ControlPanel
            params={params}
            updateParam={updateParam}
            resetParams={resetParams}
            structureType={structureType}
            setStructureType={setStructureType}
            showMesh={showMesh}
            setShowMesh={setShowMesh}
            showNodes={showNodes}
            setShowNodes={setShowNodes}
            showOriginal={showOriginal}
            setShowOriginal={setShowOriginal}
            showStressContour={showStressContour}
            setShowStressContour={setShowStressContour}
            deflectionScale={deflectionScale}
            setDeflectionScale={setDeflectionScale}
          />
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 relative p-4">
            <CanvasViewer
              result={result}
              params={params}
              showMesh={showMesh}
              showNodes={showNodes}
              showOriginal={showOriginal}
              showStressContour={showStressContour}
              deflectionScale={deflectionScale}
            />
          </div>

          <div className="h-20 flex items-center justify-center shrink-0 border-t border-slate-700 bg-slate-800/50">
            <AnimationControls
              isAnimating={isAnimating}
              setIsAnimating={setIsAnimating}
              animationProgress={animationProgress}
              setAnimationProgress={setAnimationProgress}
              animationSpeed={animationSpeed}
              setAnimationSpeed={setAnimationSpeed}
            />
          </div>
        </main>

        <aside className="w-72 shrink-0 border-l border-slate-700 overflow-hidden">
          <DataPanel
            result={result}
            fullResult={fullResult}
            params={params}
            structureType={structureType}
            animationProgress={animationProgress}
          />
        </aside>
      </div>
    </div>
  );
}
