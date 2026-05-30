import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Activity, BarChart3, Layers, RotateCcw, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { phenomenaData } from '../data/phenomena';
import PulsarAnimation from '../components/phenomena/PulsarAnimation';
import SpectrumChart from '../components/visualization/SpectrumChart';
import FoldDiagram from '../components/visualization/FoldDiagram';
import ControlPanel from '../components/ui/ControlPanel';
import PrincipleSection from '../components/ui/PrincipleSection';
import Slider from '../components/ui/Slider';
import Button from '../components/ui/Button';

export default function PulsarPage() {
  const phenomenon = phenomenaData.find(p => p.id === 'pulsar')!;
  
  const {
    pulsarParams,
    pulsarData,
    animationState,
    setPulsarParams,
    generatePulsarData,
    toggleAnimation,
    setPlaybackSpeed,
    resetAnimation
  } = useAppStore();
  
  const [pulseCount, setPulseCount] = useState(0);

  useEffect(() => {
    generatePulsarData();
  }, [pulsarParams, generatePulsarData]);

  const handlePulse = useCallback((count: number) => {
    setPulseCount(count);
  }, []);

  const handleReset = () => {
    resetAnimation();
    setPulseCount(0);
  };

  const handleParamChange = (key: keyof typeof pulsarParams, value: number) => {
    setPulsarParams({ ...pulsarParams, [key]: value });
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-star-white/60 hover:text-star-cyan transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回首页</span>
          </Link>
          
          <div className="glass-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                <span className="px-3 py-1 rounded-full bg-star-cyan/10 text-star-cyan text-xs font-medium">
                  {phenomenon.category}
                </span>
                <span className={`difficulty-badge difficulty-${phenomenon.difficulty}`}>
                  {phenomenon.difficulty === 'beginner' ? '入门' : phenomenon.difficulty === 'intermediate' ? '中级' : '进阶'}
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-star-white mb-2">
                {phenomenon.name}
              </h1>
              <p className="text-star-white/70 max-w-2xl">
                {phenomenon.description}
              </p>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <div className="text-3xl font-display font-bold text-star-cyan">
                    {pulseCount}
                  </div>
                  <div className="text-xs text-star-white/50">
                    脉冲计数
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-star-cyan/10 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-star-cyan" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            <PulsarAnimation
              period={pulsarParams.period}
              pulseWidth={pulsarParams.pulseWidth}
              beamAngle={pulsarParams.beamAngle}
              isPlaying={animationState.isPlaying}
              onPulse={handlePulse}
            />

            <ControlPanel
              isPlaying={animationState.isPlaying}
              currentTime={0}
              duration={100}
              playbackSpeed={animationState.playbackSpeed}
              onPlayPause={toggleAnimation}
              onSpeedChange={setPlaybackSpeed}
              onSeek={() => {}}
              onReset={handleReset}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <SpectrumChart
                frequencies={pulsarData.spectrum.frequencies || []}
                magnitudes={pulsarData.spectrum.magnitudes || []}
                highlightPeak={true}
                title="信号频谱分析"
                unit="Hz"
              />
              
              <FoldDiagram
                foldedData={pulsarData.foldedData || []}
                phase={pulsarData.phase || []}
                title="周期折叠图"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 rounded-lg bg-star-cyan/10">
                  <BarChart3 className="w-5 h-5 text-star-cyan" />
                </div>
                <h3 className="font-display text-lg font-semibold text-star-white">
                  参数控制
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto"
                  onClick={handleReset}
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-star-white/70">脉冲周期</span>
                    <span className="text-sm font-mono text-star-cyan">
                      {pulsarParams.period.toFixed(2)} s
                    </span>
                  </div>
                  <Slider
                    value={pulsarParams.period}
                    min={0.1}
                    max={5}
                    step={0.1}
                    onChange={(v) => handleParamChange('period', v)}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-star-white/70">脉冲宽度</span>
                    <span className="text-sm font-mono text-star-cyan">
                      {(pulsarParams.pulseWidth * pulsarParams.period * 1000).toFixed(0)} ms
                    </span>
                  </div>
                  <Slider
                    value={pulsarParams.pulseWidth}
                    min={0.01}
                    max={0.5}
                    step={0.01}
                    onChange={(v) => handleParamChange('pulseWidth', v)}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-star-white/70">色散量</span>
                    <span className="text-sm font-mono text-star-cyan">
                      {pulsarParams.dispersionMeasure.toFixed(1)} pc/cm³
                    </span>
                  </div>
                  <Slider
                    value={pulsarParams.dispersionMeasure}
                    min={0}
                    max={200}
                    step={1}
                    onChange={(v) => handleParamChange('dispersionMeasure', v)}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-star-white/70">噪声水平</span>
                    <span className="text-sm font-mono text-star-cyan">
                      {(pulsarParams.noiseLevel * 100).toFixed(0)}%
                    </span>
                  </div>
                  <Slider
                    value={pulsarParams.noiseLevel}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={(v) => handleParamChange('noiseLevel', v)}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-star-white/70">波束角度</span>
                    <span className="text-sm font-mono text-star-cyan">
                      {pulsarParams.beamAngle.toFixed(1)}°
                    </span>
                  </div>
                  <Slider
                    value={pulsarParams.beamAngle}
                    min={1}
                    max={30}
                    step={1}
                    onChange={(v) => handleParamChange('beamAngle', v)}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-star-white/70">自转速度</span>
                  <span className="text-sm font-mono text-star-cyan">
                    {pulsarParams.rotationSpeed.toFixed(1)}x
                  </span>
                  </div>
                  <Slider
                    value={pulsarParams.rotationSpeed}
                    min={0.5}
                    max={3}
                    step={0.1}
                    onChange={(v) => handleParamChange('rotationSpeed', v)}
                  />
                </div>
              </div>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-star-gold/10">
                <Activity className="w-5 h-5 text-star-gold" />
              </div>
              <h3 className="font-display text-lg font-semibold text-star-white">
                信号特征
              </h3>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-space-700/50">
                  <span className="text-sm text-star-white/60">中心频率</span>
                  <span className="text-sm font-mono text-star-white">1400 MHz</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-space-700/50">
                  <span className="text-sm text-star-white/60">采样率</span>
                  <span className="text-sm font-mono text-star-white">1000 Hz</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-space-700/50">
                  <span className="text-sm text-star-white/60">观测时长</span>
                  <span className="text-sm font-mono text-star-white">10 s</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-space-700/50">
                  <span className="text-sm text-star-white/60">峰值频率</span>
                  <span className="text-sm font-mono text-star-gold">
                    {pulsarData.spectrum.peakFrequency.toFixed(1)} Hz
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-star-white/60">脉冲周期</span>
                  <span className="text-sm font-mono text-star-cyan">
                    {pulsarParams.period.toFixed(3)} s
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 rounded-lg bg-star-orange/10">
              <Layers className="w-5 h-5 text-star-orange" />
            </div>
            <h3 className="font-display text-xl font-semibold text-star-white">
              原理分析
            </h3>
          </div>

          <div className="space-y-6">
            {phenomenon.principles.map((principle, index) => (
              <PrincipleSection
                key={index}
                title={principle.title}
                content={principle.content}
                formulas={principle.formulas}
                isExpanded={index === 0}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
