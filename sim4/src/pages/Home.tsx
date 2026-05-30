import { useState, useCallback, useRef, useEffect } from 'react';
import { Cog, Menu, X, Download, Maximize2, Minimize2 } from 'lucide-react';
import useMechanismState from '../hooks/useMechanismState';
import useAnimationLoop from '../hooks/useAnimationLoop';
import SimulationCanvas from '../components/Canvas/SimulationCanvas';
import PlaybackControls from '../components/Canvas/PlaybackControls';
import ParameterSlider from '../components/ControlPanel/ParameterSlider';
import MechanismSelector from '../components/ControlPanel/MechanismSelector';
import DisplayOptions from '../components/ControlPanel/DisplayOptions';
import DataCards from '../components/Analysis/DataCards';
import DataChart from '../components/Analysis/DataChart';
import TheoryPanel from '../components/Theory/TheoryPanel';
import { exportToCSV } from '../analysis/motionData';
import { generateFullTrajectory } from '../analysis/trajectory';

export default function Home() {
  const {
    params,
    state,
    displayOptions,
    mechanismType,
    isParamsValid,
    validationMessage,
    collisions,
    motionData,
    hasCollision,
    setParams,
    setDisplayOptions,
    setMechanismType,
    updateState,
    reset,
    clearTrace,
  } = useMechanismState('crank-rocker');

  const [isPlaying, setIsPlaying] = useState(false);
  const [canvasScale, setCanvasScale] = useState(1);
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const animationCallback = useCallback((deltaTime: number) => {
    updateState(deltaTime);
  }, [updateState]);

  useAnimationLoop(animationCallback, isPlaying, { autoStart: false });

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
  }, []);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    reset();
  }, [reset]);

  const handleStepForward = useCallback(() => {
    updateState(1 / 60);
  }, [updateState]);

  const handleStepBackward = useCallback(() => {
    updateState(-1 / 60);
  }, [updateState]);

  const handleExportData = useCallback(() => {
    const trajectory = generateFullTrajectory(params, 360);
    const csv = exportToCSV(motionData, trajectory);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'mechanism_data.csv';
    link.click();
  }, [params, motionData]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col">
      <header className="flex-shrink-0 px-6 py-4 border-b border-slate-700/50 bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 shadow-lg shadow-cyan-500/20">
              <Cog className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">
                四杆机构运动仿真平台
              </h1>
              <p className="text-xs text-slate-400">
                Four-Bar Linkage Motion Simulation
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowLeftPanel(!showLeftPanel)}
              className={`p-2 rounded-lg transition-colors ${
                showLeftPanel ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-700/50 text-slate-400 hover:bg-slate-600/50'
              }`}
              title="参数面板"
            >
              {showLeftPanel ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setShowRightPanel(!showRightPanel)}
              className={`p-2 rounded-lg transition-colors ${
                showRightPanel ? 'bg-cyan-500/20 text-cyan-400' : 'bg-slate-700/50 text-slate-400 hover:bg-slate-600/50'
              }`}
              title="分析面板"
            >
              {showRightPanel ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              onClick={handleExportData}
              className="p-2 rounded-lg bg-slate-700/50 text-slate-400 hover:bg-slate-600/50 hover:text-slate-300 transition-colors"
              title="导出数据"
            >
              <Download className="w-5 h-5" />
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg bg-slate-700/50 text-slate-400 hover:bg-slate-600/50 hover:text-slate-300 transition-colors"
              title="全屏"
            >
              {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {showLeftPanel && (
          <aside className="w-80 flex-shrink-0 overflow-y-auto border-r border-slate-700/50 bg-slate-900/30 p-4 space-y-6">
            <MechanismSelector
              selectedType={mechanismType}
              onChange={setMechanismType}
              isValid={isParamsValid}
              validationMessage={validationMessage}
            />

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                杆长参数
              </h3>
              <ParameterSlider
                label="r₁ 机架长度"
                value={params.r1}
                min={50}
                max={300}
                unit="px"
                onChange={(v) => setParams({ r1: v })}
                color="slate"
              />
              <ParameterSlider
                label="r₂ 曲柄长度"
                value={params.r2}
                min={20}
                max={250}
                unit="px"
                onChange={(v) => setParams({ r2: v })}
                color="cyan"
              />
              <ParameterSlider
                label="r₃ 连杆长度"
                value={params.r3}
                min={50}
                max={300}
                unit="px"
                onChange={(v) => setParams({ r3: v })}
                color="green"
              />
              <ParameterSlider
                label="r₄ 摇杆长度"
                value={params.r4}
                min={50}
                max={300}
                unit="px"
                onChange={(v) => setParams({ r4: v })}
                color="purple"
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                运动参数
              </h3>
              <ParameterSlider
                label="曲柄角速度 ω₂"
                value={params.omega2}
                min={0.1}
                max={10}
                step={0.1}
                unit="rad/s"
                onChange={(v) => setParams({ omega2: v })}
                color="orange"
              />
              <ParameterSlider
                label="轨迹点位置"
                value={params.tracePointRatio}
                min={0}
                max={1}
                step={0.05}
                onChange={(v) => setParams({ tracePointRatio: v })}
                color="orange"
              />
            </div>

            <DisplayOptions
              options={displayOptions}
              onChange={setDisplayOptions}
              onClearTrace={clearTrace}
            />
          </aside>
        )}

        <section className="flex-1 flex flex-col overflow-hidden p-4">
          <div className="flex-1 min-h-0 flex items-center justify-center">
            <SimulationCanvas
              state={state}
              displayOptions={displayOptions}
              collisions={collisions}
              hasCollision={hasCollision}
              width={900}
              height={600}
              scale={canvasScale}
            />
          </div>
          
          <PlaybackControls
            isPlaying={isPlaying}
            onPlay={handlePlay}
            onPause={handlePause}
            onReset={handleReset}
            onStepForward={handleStepForward}
            onStepBackward={handleStepBackward}
            disabled={!isParamsValid}
          />

          <div className="flex items-center justify-center gap-4 pb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">缩放</span>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={canvasScale}
                onChange={(e) => setCanvasScale(parseFloat(e.target.value))}
                className="w-24"
              />
              <span className="text-xs font-mono text-slate-400 w-10">
                {Math.round(canvasScale * 100)}%
              </span>
            </div>
          </div>
        </section>

        {showRightPanel && (
          <aside className="w-80 flex-shrink-0 overflow-y-auto border-l border-slate-700/50 bg-slate-900/30 p-4 space-y-6">
            <DataCards
              state={state}
              params={params}
              collisions={collisions}
              hasCollision={hasCollision}
            />
            
            <DataChart
              motionData={motionData}
              currentTheta2={state.angles.theta2}
            />

            <TheoryPanel
              params={params}
              mechanismType={mechanismType}
              isValid={isParamsValid}
            />
          </aside>
        )}
      </main>

      <footer className="flex-shrink-0 px-6 py-3 border-t border-slate-700/50 bg-slate-900/50">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-4">
            <span>四杆机构运动仿真平台 v1.0</span>
            <span className="text-slate-600">|</span>
            <span>基于机械原理 - 格拉霍夫定理</span>
          </div>
          <div className="flex items-center gap-4">
            <span>支持: 曲柄摇杆 / 双曲柄 / 双摇杆</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
