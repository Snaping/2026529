import React, { useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, Check, Scissors, FlaskConical, Atom, Calculator, Award } from 'lucide-react';
import { demoSteps } from '@/utils/carbonMath';

const sampleArtifacts = [
  { name: '古埃及木乃伊棺木', age: 3500, ratio: 65.2 },
  { name: '汉代丝绸残片', age: 2200, ratio: 76.7 },
  { name: '猛犸象化石', age: 28650, ratio: 3.1 },
  { name: '甲骨文甲骨', age: 3300, ratio: 67.0 },
];

const stepIcons = [Scissors, FlaskConical, Atom, Calculator, Award];

export default function ArchaeologyDemo() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedArtifact, setSelectedArtifact] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [animationPhase, setAnimationPhase] = useState(0);

  const artifact = sampleArtifacts[selectedArtifact];

  const advanceStep = useCallback(() => {
    setCurrentStep((prev) => {
      if (prev >= demoSteps.length - 1) {
        setIsPlaying(false);
        setShowResult(true);
        return prev;
      }
      return prev + 1;
    });
  }, []);

  useEffect(() => {
    if (isPlaying && currentStep < demoSteps.length) {
      const timer = setTimeout(() => {
        advanceStep();
      }, demoSteps[currentStep].duration);

      const phaseTimer = setTimeout(() => {
        setAnimationPhase(1);
      }, demoSteps[currentStep].duration / 2);

      return () => {
        clearTimeout(timer);
        clearTimeout(phaseTimer);
      };
    }
  }, [isPlaying, currentStep, advanceStep]);

  const handlePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStep(0);
    setShowResult(false);
    setAnimationPhase(0);
  };

  const handleArtifactChange = (index: number) => {
    setSelectedArtifact(index);
    handleReset();
  };

  const StepIcon = stepIcons[currentStep] || Atom;

  return (
    <div className="glass-card p-6 mt-6 animate-slide-up" style={{ animationDelay: '1s' }}>
      <h2 className="text-2xl font-display font-bold text-gradient mb-6">
        考古场景演示：碳14定年法的实际应用
      </h2>

      <div className="mb-6">
        <p className="text-gray-400 mb-3">选择要测定的古董样本：</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {sampleArtifacts.map((item, index) => (
            <button
              key={index}
              onClick={() => handleArtifactChange(index)}
              className={`p-3 rounded-lg border transition-all ${
                selectedArtifact === index
                  ? 'border-amber-500 bg-amber-500/20 text-amber-400'
                  : 'border-white/10 bg-white/5 text-gray-300 hover:border-amber-500/50'
              }`}
            >
              <p className="font-semibold text-sm">{item.name}</p>
              <p className="text-xs opacity-70 mt-1">约{item.age.toLocaleString()}年前</p>
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <div className="flex items-center justify-between mb-8">
          {demoSteps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                    index < currentStep
                      ? 'bg-moss-500 text-white'
                      : index === currentStep
                      ? 'bg-amber-500 text-white animate-glow scale-110'
                      : 'bg-gray-700 text-gray-400'
                  }`}
                >
                  {index < currentStep ? (
                    <Check size={20} />
                  ) : (
                    React.createElement(stepIcons[index], { size: 20 })
                  )}
                </div>
                <p
                  className={`text-xs mt-2 text-center max-w-20 transition-colors ${
                    index <= currentStep ? 'text-amber-400' : 'text-gray-500'
                  }`}
                >
                  {step.title}
                </p>
              </div>
              {index < demoSteps.length - 1 && (
                <div className="flex-1 mx-2">
                  <div
                    className={`h-1 rounded-full transition-all duration-1000 ${
                      index < currentStep ? 'bg-moss-500' : 'bg-gray-700'
                    }`}
                    style={{
                      width: index === currentStep && animationPhase === 1 ? '100%' : index < currentStep ? '100%' : '0%',
                    }}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="relative h-80 bg-gradient-to-b from-indigo-950/50 to-indigo-900/30 rounded-2xl overflow-hidden border border-white/10">
          <div className="absolute inset-0 flex items-center justify-center">
            {currentStep === 0 && (
              <div className="text-center animate-fade-in">
                <div className="relative inline-block mb-4">
                  <div className="text-8xl animate-float">🏺</div>
                  <div
                    className={`absolute -top-2 -right-2 transition-all duration-500 ${
                      animationPhase === 1 ? 'opacity-100 scale-100' : 'opacity-0 scale-50'
                    }`}
                  >
                    <Scissors size={32} className="text-amber-400" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gradient mb-2">{demoSteps[0].title}</h3>
                <p className="text-gray-400 max-w-md mx-auto">{demoSteps[0].description}</p>
                <p className="text-amber-400 mt-3 text-sm">正在从「{artifact.name}」中提取样本...</p>
              </div>
            )}

            {currentStep === 1 && (
              <div className="text-center animate-fade-in">
                <div className="flex justify-center items-center gap-8 mb-4">
                  <div className="text-6xl animate-float" style={{ animationDelay: '0s' }}>🧪</div>
                  <div className="text-5xl animate-float" style={{ animationDelay: '0.2s' }}>⚗️</div>
                  <div className="text-6xl animate-float" style={{ animationDelay: '0.4s' }}>🔬</div>
                </div>
                <h3 className="text-xl font-bold text-gradient mb-2">{demoSteps[1].title}</h3>
                <p className="text-gray-400 max-w-md mx-auto">{demoSteps[1].description}</p>
                <div className="mt-4 w-64 mx-auto">
                  <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-moss-400 transition-all duration-1000"
                      style={{ width: animationPhase === 1 ? '100%' : '50%' }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">样本净化中...</p>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="text-center animate-fade-in">
                <div className="relative inline-block mb-4">
                  <div className="text-7xl animate-pulse-slow">⚛️</div>
                  <div
                    className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                      animationPhase === 1 ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <div className="w-24 h-24 border-4 border-amber-400/30 rounded-full animate-ping" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gradient mb-2">{demoSteps[2].title}</h3>
                <p className="text-gray-400 max-w-md mx-auto">{demoSteps[2].description}</p>
                <div className="mt-4 bg-black/30 rounded-lg p-4 inline-block">
                  <p className="text-moss-400 font-mono text-lg">
                    C¹⁴ / C¹² = {artifact.ratio.toFixed(2)}%
                  </p>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="text-center animate-fade-in">
                <div className="flex justify-center items-center gap-4 mb-4">
                  <Atom size={64} className="text-amber-400 animate-spin" style={{ animationDuration: '3s' }} />
                  <Calculator size={48} className="text-moss-400" />
                </div>
                <h3 className="text-xl font-bold text-gradient mb-2">{demoSteps[3].title}</h3>
                <p className="text-gray-400 max-w-md mx-auto">{demoSteps[3].description}</p>
                <div className="mt-4 bg-black/30 rounded-lg p-4 text-left max-w-sm mx-auto">
                  <p className="text-gray-300 text-sm mb-2">衰变公式：</p>
                  <p className="font-mono text-amber-400 text-center">
                    t = -5730 × log₂(R / 100)
                  </p>
                  <p className="text-gray-400 text-sm mt-2 text-center">
                    t = -5730 × log₂({artifact.ratio.toFixed(2)} / 100)
                  </p>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="text-center animate-fade-in">
                <div className="mb-4">
                  <Award size={80} className="text-amber-400 mx-auto animate-float" />
                </div>
                <h3 className="text-xl font-bold text-gradient mb-2">{demoSteps[4].title}</h3>
                <p className="text-gray-400 max-w-md mx-auto">{demoSteps[4].description}</p>
                <div className="mt-6 bg-gradient-to-r from-amber-500/20 to-bronze-500/20 rounded-xl p-6 border border-amber-500/30 max-w-md mx-auto">
                  <p className="text-gray-300 mb-2">「{artifact.name}」的年代为：</p>
                  <p className="text-4xl font-bold text-gradient font-display">
                    约 {artifact.age.toLocaleString()} 年前
                  </p>
                  <p className="text-gray-400 text-sm mt-2">
                    与实际考古测定结果高度吻合 ✨
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 bg-black/20 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-300">
                当前步骤：
                <span className="text-amber-400 font-semibold ml-2">
                  {demoSteps[currentStep].title}
                </span>
              </p>
              <p className="text-gray-500 text-sm mt-1">{demoSteps[currentStep].description}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handlePlay}
                className="glow-button px-6 py-2 rounded-lg text-gray-900 font-semibold flex items-center gap-2"
                disabled={showResult}
              >
                {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                {isPlaying ? '暂停' : '开始演示'}
              </button>
              <button
                onClick={handleReset}
                className="px-6 py-2 rounded-lg border border-amber-500/50 text-amber-400 hover:bg-amber-500/10 transition-all flex items-center gap-2"
              >
                <RotateCcw size={18} />
                重置
              </button>
            </div>
          </div>
        </div>

        {showResult && (
          <div className="mt-4 flex justify-center">
            <button
              onClick={() => handleArtifactChange((selectedArtifact + 1) % sampleArtifacts.length)}
              className="flex items-center gap-2 text-amber-400 hover:text-amber-300 transition-colors"
            >
              测定下一个古董
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
