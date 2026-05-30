import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

export type EnzymeModelType = 'lock-key' | 'induced-fit' | 'competitive-inhibition' | 'non-competitive-inhibition' | 'allosteric-regulation' | 'feedback-inhibition';

export interface AnimationState {
  isPlaying: boolean;
  currentStep: number;
  progress: number;
  speed: number;
}

export interface CatalysisStep {
  id: number;
  title: string;
  description: string;
  keyPoint: string;
}

export const enzymeModels: { type: EnzymeModelType; name: string; description: string; steps: CatalysisStep[] }[] = [
  {
    type: 'lock-key',
    name: '锁钥模型',
    description: '酶的活性中心与底物的结构互补，如同锁与钥匙的关系，是酶催化反应的经典模型。',
    steps: [
      { id: 0, title: '游离状态', description: '酶和底物分子在溶液中游离存在', keyPoint: '酶具有特定的空间结构，活性中心构型固定' },
      { id: 1, title: '底物结合', description: '底物分子接近酶的活性中心', keyPoint: '底物与活性中心结构互补，精准结合' },
      { id: 2, title: '形成酶-底物复合物', description: '底物与酶通过非共价键结合', keyPoint: '氢键、离子键、疏水作用等' },
      { id: 3, title: '催化反应', description: '酶催化底物转化为产物', keyPoint: '降低反应活化能，加速反应进行' },
      { id: 4, title: '产物释放', description: '产物从酶的活性中心释放', keyPoint: '酶恢复原状，可循环使用' },
    ],
  },
  {
    type: 'induced-fit',
    name: '诱导契合模型',
    description: '酶的活性中心不是刚性的，底物结合时会诱导酶发生构象变化，使二者精准契合。',
    steps: [
      { id: 0, title: '游离状态', description: '酶和底物分子在溶液中游离存在', keyPoint: '酶的活性中心具有一定的柔性' },
      { id: 1, title: '底物接近', description: '底物分子接近酶的活性中心', keyPoint: '底物诱导酶发生构象变化' },
      { id: 2, title: '构象诱导', description: '酶的构象发生变化，使活性中心与底物互补', keyPoint: '构象变化是诱导契合的核心' },
      { id: 3, title: '形成酶-底物复合物', description: '酶与底物精准结合', keyPoint: '氢键、疏水作用、范德华力' },
      { id: 4, title: '催化反应', description: '酶催化底物转化为产物', keyPoint: '过渡态稳定化、酸碱催化、共价催化' },
      { id: 5, title: '产物释放', description: '产物从酶的活性中心释放', keyPoint: '酶恢复原状，可循环使用' },
    ],
  },
  {
    type: 'competitive-inhibition',
    name: '竞争性抑制',
    description: '抑制剂与底物结构相似，竞争结合酶的活性中心，阻止底物与酶结合。',
    steps: [
      { id: 0, title: '游离状态', description: '酶、底物、抑制剂共存', keyPoint: '抑制剂与底物结构相似' },
      { id: 1, title: '竞争结合', description: '抑制剂与底物竞争活性中心', keyPoint: '增加底物浓度可解除抑制' },
      { id: 2, title: '形成酶-抑制剂复合物', description: '抑制剂占据活性中心', keyPoint: '抑制剂不被催化，不生成产物' },
      { id: 3, title: '底物无法结合', description: '底物无法与酶结合', keyPoint: '反应速率降低' },
    ],
  },
  {
    type: 'non-competitive-inhibition',
    name: '非竞争性抑制',
    description: '抑制剂结合酶的别构部位，改变酶的构象，使活性中心功能丧失。',
    steps: [
      { id: 0, title: '游离状态', description: '酶、底物、抑制剂共存', keyPoint: '抑制剂结合别构部位' },
      { id: 1, title: '抑制剂结合', description: '抑制剂结合酶的别构部位', keyPoint: '抑制剂与底物结构不相似' },
      { id: 2, title: '构象变化', description: '酶的构象发生变化', keyPoint: '活性中心结构改变' },
      { id: 3, title: '底物结合但不反应', description: '底物可以结合但无法反应', keyPoint: '增加底物浓度无法解除抑制' },
    ],
  },
  {
    type: 'allosteric-regulation',
    name: '别构调节',
    description: '调节物结合酶的别构部位，改变酶的构象，调节酶的活性。',
    steps: [
      { id: 0, title: '游离状态', description: '酶处于低活性状态', keyPoint: '别构酶具有多个亚基' },
      { id: 1, title: '激活剂结合', description: '激活剂结合别构部位', keyPoint: '正协同效应' },
      { id: 2, title: '构象变化', description: '酶的构象发生变化', keyPoint: '活性中心形成' },
      { id: 3, title: '底物结合', description: '底物结合活性中心', keyPoint: '反应速率增加' },
      { id: 4, title: '催化反应', description: '酶催化底物转化为产物', keyPoint: '别构调节是可逆的' },
    ],
  },
  {
    type: 'feedback-inhibition',
    name: '反馈抑制',
    description: '代谢途径的终产物抑制该途径的关键酶，调节代谢速率。',
    steps: [
      { id: 0, title: '初始状态', description: '代谢途径起始', keyPoint: '终产物浓度低' },
      { id: 1, title: '催化反应', description: '底物A转化为中间产物B', keyPoint: '酶1催化第一步反应' },
      { id: 2, title: '继续催化', description: '中间产物B转化为终产物C', keyPoint: '酶2催化第二步反应' },
      { id: 3, title: '终产物积累', description: '终产物C积累', keyPoint: '终产物浓度升高' },
      { id: 4, title: '反馈抑制', description: '终产物C抑制酶1的活性', keyPoint: '负反馈调节' },
    ],
  },
];

interface EnzymeAnimationProps {
  modelType: EnzymeModelType;
  onStepChange?: (step: number) => void;
}

export default function EnzymeAnimation({ modelType, onStepChange }: EnzymeAnimationProps) {
  const [animationState, setAnimationState] = useState<AnimationState>({
    isPlaying: false,
    currentStep: 0,
    progress: 0,
    speed: 1,
  });

  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  const currentModel = enzymeModels.find(m => m.type === modelType) || enzymeModels[0];
  const totalSteps = currentModel.steps.length;

  const animate = useCallback((timestamp: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = timestamp;
    const deltaTime = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;

    setAnimationState(prev => {
      const newProgress = prev.progress + (deltaTime / 2000) * prev.speed;

      if (newProgress >= 1) {
        const nextStep = (prev.currentStep + 1) % totalSteps;
        onStepChange?.(nextStep);
        return {
          ...prev,
          currentStep: prev.currentStep === totalSteps - 1
            ? prev.currentStep
            : nextStep,
          progress: prev.currentStep === totalSteps - 1 ? 1 : 0,
          isPlaying: prev.currentStep !== totalSteps - 1 ? false : prev.isPlaying,
        };
      }

      return {
        ...prev,
        progress: newProgress,
      };
    });

    animationRef.current = requestAnimationFrame(animate);
  }, [totalSteps, onStepChange]);

  useEffect(() => {
    if (animationState.isPlaying) {
      lastTimeRef.current = 0;
      animationRef.current = requestAnimationFrame(animate);
    } else if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animationState.isPlaying, animate]);

  const togglePlay = () => {
    setAnimationState(prev => ({
      ...prev,
      isPlaying: !prev.isPlaying,
    }));
  };

  const resetAnimation = () => {
    setAnimationState({
      isPlaying: false,
      currentStep: 0,
      progress: 0,
      speed: 1,
    });
    onStepChange?.(0);
  };

  const nextStep = () => {
    setAnimationState(prev => ({
      ...prev,
      currentStep: (prev.currentStep + 1) % totalSteps,
      progress: 0,
      isPlaying: false,
    }));
    onStepChange?.((animationState.currentStep + 1) % totalSteps);
  };

  const setSpeed = (speed: number) => {
    setAnimationState(prev => ({ ...prev, speed }));
  };

  const goToStep = (step: number) => {
    setAnimationState(prev => ({
      ...prev,
      currentStep: step,
      progress: 0,
      isPlaying: false,
    }));
    onStepChange?.(step);
  };

  const renderAnimationContent = () => {
    switch (modelType) {
      case 'lock-key':
        return <LockKeyAnimation step={animationState.currentStep} progress={animationState.progress} />;
      case 'induced-fit':
        return <InducedFitAnimation step={animationState.currentStep} progress={animationState.progress} />;
      case 'competitive-inhibition':
        return <CompetitiveInhibitionAnimation step={animationState.currentStep} progress={animationState.progress} />;
      case 'non-competitive-inhibition':
        return <NonCompetitiveInhibitionAnimation step={animationState.currentStep} progress={animationState.progress} />;
      case 'allosteric-regulation':
        return <AllostericRegulationAnimation step={animationState.currentStep} progress={animationState.progress} />;
      case 'feedback-inhibition':
        return <FeedbackInhibitionAnimation step={animationState.currentStep} progress={animationState.progress} />;
      default:
        return <LockKeyAnimation step={animationState.currentStep} progress={animationState.progress} />;
    }
  };

  return (
    <div className="w-full">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-white">{currentModel.name}</h3>
            <p className="text-slate-400 text-sm mt-1">{currentModel.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <Info className="w-5 h-5 text-cyan-400" />
            <span className="text-cyan-400 text-sm">步骤 {animationState.currentStep + 1}/{totalSteps}</span>
          </div>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 mb-4 min-h-[320px] flex items-center justify-center overflow-hidden">
          {renderAnimationContent()}
        </div>

        <div className="mb-4">
          <div className="bg-slate-700 rounded-full h-2 mb-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full transition-all duration-100"
              style={{
                width: `${((animationState.currentStep + animationState.progress) / totalSteps) * 100}%`,
              }}
            />
          </div>
          <div className="flex justify-between gap-1">
            {currentModel.steps.map((step, index) => (
              <button
                key={step.id}
                onClick={() => goToStep(index)}
                className={cn(
                  'flex-1 text-center py-1 px-2 text-xs rounded transition-all',
                  index <= animationState.currentStep
                    ? 'text-cyan-400'
                    : 'text-slate-500 hover:text-slate-300'
                )}
              >
                {step.title}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg"
            >
              {animationState.isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {animationState.isPlaying ? '暂停' : '播放'}
            </button>
            <button
              onClick={resetAnimation}
              className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-2 rounded-lg flex items-center gap-1 transition-all"
            >
              <RotateCcw className="w-5 h-5" />
              重置
            </button>
            <button
              onClick={nextStep}
              className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-2 rounded-lg flex items-center gap-1 transition-all"
            >
              <ChevronRight className="w-5 h-5" />
              下一步
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 text-sm">速度:</span>
            {[0.5, 1, 1.5, 2].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={cn(
                  'px-3 py-1 rounded text-sm transition-all',
                  animationState.speed === s
                    ? 'bg-cyan-500 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                )}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4 bg-slate-800/50 rounded-xl p-4 border border-slate-700">
        <div className="flex items-start gap-3">
          <div className="bg-cyan-500/20 p-2 rounded-lg">
            <Info className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h4 className="text-lg font-semibold text-white">
              {currentModel.steps[animationState.currentStep].title}
            </h4>
            <p className="text-slate-300 text-sm mt-1">
              {currentModel.steps[animationState.currentStep].description}
            </p>
            <div className="mt-2 bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-3">
              <p className="text-cyan-300 text-sm font-medium">
                🔬 关键知识点: {currentModel.steps[animationState.currentStep].keyPoint}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function LockKeyAnimation({ step, progress }: { step: number; progress: number }) {
  const enzymeX = 250;
  const enzymeY = 160;
  const substrateStartX = 80;
  const substrateY = 160;
  const productX = 420;

  const getSubstrateX = step === 0
    ? substrateStartX + (enzymeX - substrateStartX - 80) * progress
    : step === 1
    ? enzymeX - 80 + progress * 40
    : step >= 2
    ? enzymeX - 40
    : step === 3
    ? enzymeX - 40
    : enzymeX - 40 + (productX - (enzymeX - 40)) * progress;

  const getProductOpacity = step < 3 ? 0 : step === 3 ? progress : 1;
  const getSubstrateOpacity = step < 3 ? 1 : step === 3 ? 1 - progress : 0;
  const isBound = step >= 2 && step < 4;

  return (
    <svg width="500" height="320" viewBox="0 0 500 320">
      <defs>
        <radialGradient id="enzymeGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0891b2" />
        </radialGradient>
        <radialGradient id="substrateGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <radialGradient id="productGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <text x="250" y="30" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold">
        锁钥模型 (Lock and Key Model)
      </text>

      <g transform={`translate(${enzymeX}, ${enzymeY})`}>
        <ellipse cx="0" cy="0" rx="70" ry="55" fill="url(#enzymeGradient)" filter="url(#glow)" />
        <path
          d="M -25,-25 L -15,25 L 15,25 L 25,-25 Z"
          fill="#0f172a"
          opacity="0.8"
        />
        <text x="0" y="-60" textAnchor="middle" fill="#67e8f9" fontSize="12">
          酶 (Enzyme)
        </text>
        <text x="0" y="5" textAnchor="middle" fill="#94a3b8" fontSize="10">
          活性中心
        </text>
      </g>

      {getSubstrateOpacity > 0 && (
        <g
          transform={`translate(${getSubstrateX}, ${substrateY})`}
          style={{ opacity: getSubstrateOpacity }}
        >
          <rect
            x="-25"
            y="-20"
            width="50"
            height="40"
            rx="5"
            fill="url(#substrateGradient)"
            filter="url(#glow)"
          />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">
            底物
          </text>
        </g>
      )}

      {getProductOpacity > 0 && (
        <g
          transform={`translate(${productX + (step === 4 ? progress * 30 : 0)}, ${substrateY})`}
          style={{ opacity: getProductOpacity }}
        >
          <circle cx="-15" cy="-15" r="18" fill="url(#productGradient)" filter="url(#glow)" />
          <circle cx="15" cy="15" r="18" fill="url(#productGradient)" filter="url(#glow)" />
          <text x="0" y="35" textAnchor="middle" fill="#86efac" fontSize="11">
            产物
          </text>
        </g>
      )}

      {isBound && (
        <g>
          <path
            d={`M ${getSubstrateX + 30},${substrateY - 30} Q ${getSubstrateX + 50},${substrateY - 50} ${enzymeX - 50},${enzymeY - 30}`}
            stroke="#67e8f9"
            strokeWidth="2"
            fill="none"
            strokeDasharray="5,5"
            opacity="0.6"
          />
          <text
            x={(getSubstrateX + enzymeX) / 2}
            y={substrateY - 55}
            textAnchor="middle"
            fill="#67e8f9"
            fontSize="10"
          >
            氢键
          </text>
        </g>
      )}

      <g transform="translate(80, 280)">
        <circle cx="0" cy="0" r="8" fill="url(#substrateGradient)" />
        <text x="15" y="4" fill="#cbd5e1" fontSize="10">底物 (Substrate)</text>
      </g>
      <g transform="translate(180, 280)">
        <circle cx="0" cy="0" r="8" fill="url(#enzymeGradient)" />
        <text x="15" y="4" fill="#cbd5e1" fontSize="10">酶 (Enzyme)</text>
      </g>
      <g transform="translate(280, 280)">
        <circle cx="0" cy="0" r="8" fill="url(#productGradient)" />
        <text x="15" y="4" fill="#cbd5e1" fontSize="10">产物 (Product)</text>
      </g>
    </svg>
  );
}

function InducedFitAnimation({ step, progress }: { step: number; progress: number }) {
  const enzymeX = 250;
  const enzymeY = 160;
  const substrateY = 160;
  const substrateX = step === 0 ? 80 + progress * 50 : step === 1 ? 130 + progress * 50 : step >= 2 ? 180 : 180;
  const enzymeScale = step < 2 ? 1 : step === 2 ? 1 + progress * 0.15 : 1.15;
  const enzymeRotation = step < 2 ? 0 : step === 2 ? progress * 10 : 10;

  return (
    <svg width="500" height="320" viewBox="0 0 500 320">
      <defs>
        <radialGradient id="ifEnzymeGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#7c3aed" />
        </radialGradient>
        <radialGradient id="ifSubstrateGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#ec4899" />
        </radialGradient>
        <radialGradient id="ifProductGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#10b981" />
        </radialGradient>
        <filter id="ifGlow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <text x="250" y="30" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold">
        诱导契合模型 (Induced Fit Model)
      </text>

      <g
        transform={`translate(${enzymeX}, ${enzymeY}) scale(${enzymeScale}) rotate(${enzymeRotation})`}
        style={{ transition: 'transform 0.3s ease-out' }}
      >
        <ellipse cx="0" cy="0" rx="75" ry="60" fill="url(#ifEnzymeGradient)" filter="url(#ifGlow)" />
        <path
          d={step < 2
            ? "M -30,-30 L -10,30 L 10,30 L 30,-30 Z"
            : "M -20,-35 L -10,30 L 10,30 L 20,-35 Z"}
          fill="#0f172a"
          opacity="0.8"
          style={{ transition: 'd 0.5s ease-in-out' }}
        />
        <text x="0" y="-65" textAnchor="middle" fill="#c4b5fd" fontSize="12">
          酶 (Enzyme)
        </text>
        <text x="0" y="5" textAnchor="middle" fill="#94a3b8" fontSize="10">
          {step >= 2 ? '构象变化' : '活性中心'}
        </text>
      </g>

      {step < 5 && (
        <g transform={`translate(${substrateX}, ${substrateY})`}>
          <path
            d="M -20,-25 L 20,-25 L 25,0 L 20,25 L -20,25 L -25,0 Z"
            fill="url(#ifSubstrateGradient)"
            filter="url(#ifGlow)"
          />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">
            底物
          </text>
        </g>
      )}

      {step >= 4 && (
        <g transform={`translate(${400 + (step === 5 ? progress * 30 : 0)}, ${substrateY})`}>
          <circle cx="-20" cy="-10" r="15" fill="url(#ifProductGradient)" filter="url(#ifGlow)" />
          <circle cx="20" cy="10" r="15" fill="url(#ifProductGradient)" filter="url(#ifGlow)" />
          <text x="0" y="40" textAnchor="middle" fill="#6ee7b7" fontSize="11">
            产物
          </text>
        </g>
      )}

      {step >= 2 && step < 4 && (
        <g>
          <path
            d={`M ${substrateX + 30},${substrateY - 40} Q ${(substrateX + enzymeX) / 2},${substrateY - 70} ${enzymeX - 50},${enzymeY - 40}`}
            stroke="#c4b5fd"
            strokeWidth="2"
            fill="none"
            strokeDasharray="5,5"
          />
          <text
            x={(substrateX + enzymeX) / 2}
            y={substrateY - 80}
            textAnchor="middle"
            fill="#c4b5fd"
            fontSize="10"
          >
            诱导契合
          </text>
        </g>
      )}

      {step === 2 && (
        <g>
          <path
            d={`M ${enzymeX - 80},${enzymeY + 70} Q ${enzymeX},${enzymeY + 100} ${enzymeX + 80},${enzymeY + 70}`}
            stroke="#f472b6"
            strokeWidth="2"
            fill="none"
            strokeDasharray="3,3"
            opacity={progress}
          />
          <text
            x={enzymeX}
            y={enzymeY + 115}
            textAnchor="middle"
            fill="#f472b6"
            fontSize="10"
            opacity={progress}
          >
            构象变化箭头
          </text>
        </g>
      )}
    </svg>
  );
}

function CompetitiveInhibitionAnimation({ step, progress }: { step: number; progress: number }) {
  const enzymeX = 250;
  const enzymeY = 160;
  const substrateY = 160;
  const substrateX = step === 0 ? 80 : step === 1 ? 120 + progress * 30 : 150;
  const inhibitorX = step === 0 ? 420 : step === 1 ? 380 - progress * 60 : step >= 2 ? 320 : 320;
  const inhibitorBound = step >= 2;

  return (
    <svg width="500" height="320" viewBox="0 0 500 320">
      <defs>
        <radialGradient id="ciEnzymeGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#dc2626" />
        </radialGradient>
        <radialGradient id="ciSubstrateGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <radialGradient id="inhibitorGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#9333ea" />
        </radialGradient>
        <filter id="ciGlow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <text x="250" y="30" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold">
        竞争性抑制 (Competitive Inhibition)
      </text>

      <g transform={`translate(${enzymeX}, ${enzymeY})`}>
        <ellipse cx="0" cy="0" rx="70" ry="55" fill="url(#ciEnzymeGradient)" filter="url(#ciGlow)" />
        <path
          d="M -25,-25 L -15,25 L 15,25 L 25,-25 Z"
          fill="#0f172a"
          opacity="0.8"
        />
        <text x="0" y="-60" textAnchor="middle" fill="#fca5a5" fontSize="12">
          酶 (Enzyme)
        </text>
      </g>

      {!inhibitorBound && (
        <g transform={`translate(${substrateX}, ${substrateY})`}>
          <rect x="-25" y="-20" width="50" height="40" rx="5" fill="url(#ciSubstrateGradient)" filter="url(#ciGlow)" />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">
            底物
          </text>
        </g>
      )}

      {inhibitorBound && (
        <g transform={`translate(${substrateX - 30}, ${substrateY + 40})`} opacity="0.5">
          <rect x="-25" y="-20" width="50" height="40" rx="5" fill="url(#ciSubstrateGradient)" />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">
            底物
          </text>
          <path d="M -30,-30 L 30,30" stroke="#ef4444" strokeWidth="3" />
          <path d="M 30,-30 L -30,30" stroke="#ef4444" strokeWidth="3" />
        </g>
      )}

      <g transform={`translate(${inhibitorX}, ${inhibitorBound ? enzymeY : substrateY})`}>
        <polygon
          points="-25,-20 25,-20 25,20 -25,20"
          fill="url(#inhibitorGradient)"
          filter="url(#ciGlow)"
        />
        <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">
          抑制剂
        </text>
      </g>

      {inhibitorBound && (
        <g>
          <path
            d={`M ${inhibitorX - 30},${substrateY - 30} Q ${(inhibitorX + enzymeX) / 2},${substrateY - 60} ${enzymeX + 30},${enzymeY - 30}`}
            stroke="#c084fc"
            strokeWidth="2"
            fill="none"
            strokeDasharray="5,5"
          />
          <text
            x={(inhibitorX + enzymeX) / 2}
            y={substrateY - 70}
            textAnchor="middle"
            fill="#c084fc"
            fontSize="10"
          >
            竞争结合
          </text>
        </g>
      )}

      <text x="250" y="290" textAnchor="middle" fill="#fca5a5" fontSize="11">
        {step === 3 ? '❌ 底物无法结合，反应被抑制' : step === 2 ? '✅ 抑制剂占据活性中心' : '竞争活性中心'}
      </text>
    </svg>
  );
}

function NonCompetitiveInhibitionAnimation({ step, progress }: { step: number; progress: number }) {
  const enzymeX = 250;
  const enzymeY = 160;
  const substrateY = 160;
  const substrateX = 120;
  const inhibitorX = step === 0 ? 420 : step >= 1 ? 420 - progress * 80 : 340;
  const enzymeDeformed = step >= 2;
  const activeSiteColor = enzymeDeformed ? '#dc2626' : '#0f172a';

  return (
    <svg width="500" height="320" viewBox="0 0 500 320">
      <defs>
        <radialGradient id="nciEnzymeGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </radialGradient>
        <radialGradient id="nciSubstrateGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#2563eb" />
        </radialGradient>
        <radialGradient id="nciInhibitorGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#4f46e5" />
        </radialGradient>
      </defs>

      <text x="250" y="30" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold">
        非竞争性抑制 (Non-competitive Inhibition)
      </text>

      <g transform={`translate(${enzymeX}, ${enzymeY})`}>
        <ellipse
          cx="0" cy="0" rx="80" ry="65" fill="url(#nciEnzymeGradient)"
        />
        <ellipse
          cx={enzymeDeformed ? -40 : -50} cy={enzymeDeformed ? 30 : 40} rx="25" ry="20" fill="#0f172a" opacity="0.6" />
        <text x="-45" y="75" textAnchor="middle" fill="#fcd34d" fontSize="10">
          别构部位
        </text>
        <path
          d={enzymeDeformed
            ? "M -20,-35 L -5,25 L 25,20 L 15,-30 Z"
            : "M -25,-25 L -15,25 L 15,25 L 25,-25 Z"}
          fill={activeSiteColor}
          opacity="0.8"
          style={{ transition: 'd 0.5s ease-in-out' }}
        />
        <text x="0" y="-15" textAnchor="middle" fill="#78350f" fontSize="10">
          {enzymeDeformed ? '❌ 活性中心变形' : '活性中心'}
        </text>
        <text x="0" y="-75" textAnchor="middle" fill="#fef3c7" fontSize="12">
          酶 (Enzyme)
        </text>
      </g>

      <g transform={`translate(${substrateX}, ${substrateY})`}>
        <rect x="-25" y="-20" width="50" height="40" rx="5" fill="url(#nciSubstrateGradient)" />
        <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">
          底物
        </text>
      </g>

      {step >= 1 && (
        <g transform={`translate(${inhibitorX}, ${step >= 2 ? enzymeY + 30 : substrateY})`}>
          <polygon
            points="0,-25 22,-12 22,12 0,25 -22,12 -22,-12"
            fill="url(#nciInhibitorGradient)"
          />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="10">
            抑制剂
          </text>
        </g>
      )}

      {enzymeDeformed && (
        <g>
          <path
            d={`M ${substrateX + 30},${substrateY} Q ${(substrateX + enzymeX) / 2},${substrateY - 30} ${enzymeX - 60},${enzymeY - 20}`}
            stroke="#ef4444"
            strokeWidth="2"
            fill="none"
            strokeDasharray="5,5"
          />
          <text
            x={(substrateX + enzymeX) / 2}
            y={substrateY - 45}
            textAnchor="middle"
            fill="#fca5a5"
            fontSize="10"
          >
            结合但不反应
          </text>
        </g>
      )}

      <text x="250" y="290" textAnchor="middle" fill="#fcd34d" fontSize="11">
        {step === 3 ? '❌ 增加底物浓度无法解除抑制' : step === 2 ? '⚠️ 活性中心构象改变' : '结合别构部位'}
      </text>
    </svg>
  );
}

function AllostericRegulationAnimation({ step, progress }: { step: number; progress: number }) {
  const enzymeX = 250;
  const enzymeY = 160;
  const substrateY = 160;
  const activatorX = step === 0 ? 420 : step >= 1 ? 420 - progress * 80 : 340;
  const substrateX = step < 3 ? 80 : step === 3 ? 80 + progress * 100 : 180;
  const enzymeActive = step >= 2;
  const productX = 400;

  return (
    <svg width="500" height="320" viewBox="0 0 500 320">
      <defs>
        <radialGradient id="arEnzymeGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#059669" />
        </radialGradient>
        <radialGradient id="arSubstrateGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0891b2" />
        </radialGradient>
        <radialGradient id="arActivatorGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </radialGradient>
        <radialGradient id="arProductGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </radialGradient>
      </defs>

      <text x="250" y="30" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold">
        别构调节 (Allosteric Regulation)
      </text>

      <g transform={`translate(${enzymeX}, ${enzymeY})`}>
        <circle cx="-30" cy="0" r="40" fill="url(#arEnzymeGradient)" />
        <circle cx="30" cy="0" r="40" fill="url(#arEnzymeGradient)" opacity="0.8" />
        <circle cx="0" cy="-35" r="35" fill="url(#arEnzymeGradient)" opacity="0.6" />

        <path
          d={enzymeActive
            ? "M -20,-20 L -10,30 L 10,30 L 20,-20 Z"
            : "M -35,-15 L -25,25 L 25,25 L 35,-15 Z"}
          fill="#0f172a"
          opacity="0.8"
        />
        <ellipse cx="55" cy="-25" rx="20" ry="15" fill="#0f172a" opacity="0.6" />

        <text x="0" y="-80" textAnchor="middle" fill="#a7f3d0" fontSize="12">
          别构酶
        </text>
        <text x="0" y="5" textAnchor="middle" fill="#94a3b8" fontSize="10">
          {enzymeActive ? '✅ 活性中心' : '❌ 无活性'}
        </text>
        <text x="60" y="-50" textAnchor="middle" fill="#fcd34d" fontSize="9">
          调节部位
        </text>
      </g>

      {step < 3 && (
        <g transform={`translate(${substrateX}, ${substrateY})`}>
          <rect x="-25" y="-20" width="50" height="40" rx="5" fill="url(#arSubstrateGradient)" />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">
            底物
          </text>
        </g>
      )}

      {step >= 1 && (
        <g transform={`translate(${activatorX}, ${step >= 2 ? enzymeY - 25 : substrateY})`}>
          <polygon
            points="0,-20 17,-10 17,10 0,20 -17,10 -17,-10"
            fill="url(#arActivatorGradient)"
          />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="10">
            激活剂
          </text>
        </g>
      )}

      {step >= 4 && (
        <g transform={`translate(${productX + (step === 4 ? progress * 30 : 0)}, ${substrateY})`}>
          <circle cx="-15" cy="-15" r="15" fill="url(#arProductGradient)" />
          <circle cx="15" cy="15" r="15" fill="url(#arProductGradient)" />
          <text x="0" y="40" textAnchor="middle" fill="#86efac" fontSize="11">
            产物
          </text>
        </g>
      )}

      {step === 2 && (
        <path
          d={`M ${substrateX + 30},${substrateY - 30} Q ${(substrateX + enzymeX) / 2},${substrateY - 60} ${enzymeX - 70},${enzymeY - 30}`}
          stroke="#67e8f9"
          strokeWidth="2"
          fill="none"
          strokeDasharray="5,5"
        />
      )}

      <text x="250" y="290" textAnchor="middle" fill="#a7f3d0" fontSize="11">
        {step === 4 ? '✅ 正协同效应，反应加速' : step === 2 ? '🔄 构象变化，活性增加' : '激活剂结合'}
      </text>
    </svg>
  );
}

function FeedbackInhibitionAnimation({ step, progress }: { step: number; progress: number }) {
  const enzyme1X = 100;
  const enzyme2X = 250;
  const enzymeY = 160;
  const substrateAX = step === 0 ? 30 : 50;
  const intermediateBX = step === 1 ? 100 : step >= 2 ? 180 : 180;
  const productCX = step === 2 ? 250 : step >= 3 ? 350 : 350;
  const showInhibition = step >= 4;

  return (
    <svg width="500" height="320" viewBox="0 0 500 320">
      <defs>
        <radialGradient id="fiEnzyme1Gradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0891b2" />
        </radialGradient>
        <radialGradient id="fiEnzyme2Gradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#7c3aed" />
        </radialGradient>
        <radialGradient id="fiAGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>
        <radialGradient id="fiBGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#ca8a04" />
        </radialGradient>
        <radialGradient id="fiCGradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#16a34a" />
        </radialGradient>
      </defs>

      <text x="250" y="30" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold">
        反馈抑制 (Feedback Inhibition)
      </text>

      <g transform={`translate(${enzyme1X}, ${enzymeY})`}>
        <ellipse cx="0" cy="0" rx="50" ry="40" fill="url(#fiEnzyme1Gradient)" />
        <path d="M -18,-18 L -10,18 L 10,18 L 18,-18 Z" fill={showInhibition ? "#ef4444" : "#0f172a"} opacity="0.8" />
        <text x="0" y="-50" textAnchor="middle" fill="#67e8f9" fontSize="11">酶1</text>
        <text x="0" y="5" textAnchor="middle" fill="#94a3b8" fontSize="9">
          {showInhibition ? '❌ 被抑制' : '活性中心'}
        </text>
      </g>

      <g transform={`translate(${enzyme2X}, ${enzymeY})`}>
        <ellipse cx="0" cy="0" rx="50" ry="40" fill="url(#fiEnzyme2Gradient)" />
        <path d="M -18,-18 L -10,18 L 10,18 L 18,-18 Z" fill="#0f172a" opacity="0.8" />
        <text x="0" y="-50" textAnchor="middle" fill="#c4b5fd" fontSize="11">酶2</text>
      </g>

      {step < 2 && (
        <g transform={`translate(${substrateAX}, ${enzymeY})`}>
          <circle cx="0" cy="0" r="20" fill="url(#fiAGradient)" />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">A</text>
        </g>
      )}

      {step >= 1 && step < 3 && (
        <g transform={`translate(${intermediateBX + (step === 1 ? progress * 80 : 0)}, ${enzymeY})`}>
          <rect x="-18" y="-18" width="36" height="36" rx="5" fill="url(#fiBGradient)" />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">B</text>
        </g>
      )}

      {step >= 2 && (
        <g transform={`translate(${productCX + (step === 2 ? progress * 100 : 0)}, ${enzymeY})`}>
          <polygon points="0,-20 17,-10 17,10 0,20 -17,10 -17,-10" fill="url(#fiCGradient)" />
          <text x="0" y="5" textAnchor="middle" fill="white" fontSize="11">C</text>
        </g>
      )}

      <g transform="translate(150, 160)">
        <path d="M 0,0 L 30,0" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#arrow)" />
        <text x="15" y="-10" textAnchor="middle" fill="#94a3b8" fontSize="10">
          {step === 1 ? '✅' : ''}
        </text>
      </g>

      <g transform="translate(300, 160)">
        <path d="M 0,0 L 30,0" stroke="#94a3b8" strokeWidth="2" markerEnd="url(#arrow)" />
        <text x="15" y="-10" textAnchor="middle" fill="#94a3b8" fontSize="10">
          {step === 2 ? '✅' : ''}
        </text>
      </g>

      {showInhibition && (
        <g>
          <path
            d={`M ${productCX},${enzymeY + 30} Q ${(productCX + enzyme1X) / 2},${enzymeY + 100} ${enzyme1X},${enzymeY + 50}`}
            stroke="#ef4444"
            strokeWidth="3"
            fill="none"
            strokeDasharray="8,4"
          />
          <polygon points={`${enzyme1X - 8},${enzymeY + 42} ${enzyme1X + 8},${enzymeY + 42} ${enzyme1X},${enzymeY + 55}`} fill="#ef4444" />
          <text
            x={(productCX + enzyme1X) / 2}
            y={enzymeY + 115}
            textAnchor="middle"
            fill="#fca5a5"
            fontSize="11"
            fontWeight="bold"
          >
            🔴 反馈抑制
          </text>
        </g>
      )}

      <g transform="translate(50, 280)">
        <text fill="#f97316" fontSize="11">底物 A</text>
      </g>
      <g transform="translate(150, 280)">
        <text fill="#eab308" fontSize="11">中间产物 B</text>
      </g>
      <g transform="translate(250, 280)">
        <text fill="#22c55e" fontSize="11">终产物 C</text>
      </g>
      <g transform="translate(350, 280)">
        <text fill="#ef4444" fontSize="11">反馈抑制</text>
      </g>

      <defs>
        <marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
          <path d="M0,0 L0,6 L9,3 z" fill="#94a3b8" />
        </marker>
      </defs>
    </svg>
  );
}
