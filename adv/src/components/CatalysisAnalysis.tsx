import React, { useState, useEffect } from 'react';
import { TrendingDown, Zap, Atom, BookOpen, Target, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EnzymeModelType, enzymeModels } from './EnzymeAnimation';

interface CatalysisAnalysisProps {
  modelType: EnzymeModelType;
  currentStep: number;
}

interface EnergyPoint {
  label: string;
  energy: number;
  description: string;
}

export default function CatalysisAnalysis({ modelType, currentStep }: CatalysisAnalysisProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [animatedEnergy, setAnimatedEnergy] = useState(0);

  const currentModel = enzymeModels.find(m => m.type === modelType) || enzymeModels[0];

  const energyData: { withEnzyme: EnergyPoint[]; withoutEnzyme: EnergyPoint[] } = {
    withEnzyme: [
      { label: '底物 (S)', energy: 100, description: '反应物初始状态' },
      { label: 'ES复合物', energy: 130, description: '酶-底物结合，能量略有升高' },
      { label: '过渡态', energy: 160, description: '最高能量点，反应的关键步骤' },
      { label: 'EP复合物', energy: 90, description: '酶-产物复合物' },
      { label: '产物 (P)', energy: 70, description: '最终产物，能量降低' },
    ],
    withoutEnzyme: [
      { label: '底物 (S)', energy: 100, description: '反应物初始状态' },
      { label: '过渡态', energy: 220, description: '无酶催化，活化能显著更高' },
      { label: '产物 (P)', energy: 70, description: '最终产物，能量相同' },
    ],
  };

  useEffect(() => {
    const targetEnergy = energyData.withEnzyme[Math.min(currentStep, energyData.withEnzyme.length - 1)].energy;
    const duration = 800;
    const startTime = Date.now();
    const startEnergy = animatedEnergy;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setAnimatedEnergy(startEnergy + (targetEnergy - startEnergy) * easeProgress);

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [currentStep]);

  const catalysisMechanisms = [
    {
      name: '邻近效应与定向排列',
      description: '酶将底物分子结合在活性中心，使它们相互接近并正确取向，增加有效碰撞频率。',
      effect: '反应速率提高 10^3 - 10^8 倍',
      icon: Target,
      color: 'from-cyan-500 to-blue-500',
    },
    {
      name: '过渡态稳定化',
      description: '酶与反应过渡态的亲和力高于底物，通过静电相互作用、氢键等稳定过渡态结构。',
      effect: '降低活化能 40 - 80 kJ/mol',
      icon: Zap,
      color: 'from-purple-500 to-pink-500',
    },
    {
      name: '酸碱催化',
      description: '酶的氨基酸侧链作为质子供体或受体，参与质子转移反应。',
      effect: '包括广义酸碱催化和特异性酸碱催化',
      icon: Atom,
      color: 'from-orange-500 to-red-500',
    },
    {
      name: '共价催化',
      description: '酶与底物形成短暂的共价中间体，改变反应途径，降低活化能。',
      effect: '常见于蛋白酶、激酶等酶类',
      icon: TrendingDown,
      color: 'from-green-500 to-emerald-500',
    },
  ];

  const modelComparisons = [
    {
      type: 'lock-key',
      name: '锁钥模型',
      proposedBy: 'Emil Fischer (1894)',
      coreIdea: '酶活性中心结构固定，与底物结构互补',
      advantages: '解释酶的专一性',
      limitations: '无法解释酶的构象变化、别构调节',
    },
    {
      type: 'induced-fit',
      name: '诱导契合模型',
      proposedBy: 'Daniel Koshland (1958)',
      coreIdea: '底物结合诱导酶构象变化，实现精准契合',
      advantages: '解释酶的柔性、别构效应、催化机制',
      limitations: '更复杂，需考虑动力学因素',
    },
  ];

  const renderEnergyGraph = () => {
    const width = 500;
    const height = 250;
    const padding = 50;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;
    const maxEnergy = 250;

    const xScale = (index: number, array: EnergyPoint[]) =>
      padding + (index / (array.length - 1)) * graphWidth;
    const yScale = (energy: number) =>
      padding + graphHeight - (energy / maxEnergy) * graphHeight;

    const createPath = (points: EnergyPoint[], smooth = true) => {
      if (points.length === 0) return '';
      let path = `M ${xScale(0, points)} ${yScale(points[0].energy)}`;

      if (smooth && points.length >= 3) {
        for (let i = 1; i < points.length; i++) {
          const prevPoint = points[i - 1];
          const currPoint = points[i];
          const nextPoint = points[i + 1] || currPoint;

          const cp1x = xScale(i - 0.5, points);
          const cp1y = yScale(prevPoint.energy);
          const cp2x = xScale(i - 0.5, points);
          const cp2y = yScale(currPoint.energy);

          path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${xScale(i, points)} ${yScale(currPoint.energy)}`;
        }
      } else {
        for (let i = 1; i < points.length; i++) {
          path += ` L ${xScale(i, points)} ${yScale(points[i].energy)}`;
        }
      }

      return path;
    };

    const activationEnergyWithEnzyme =
      energyData.withEnzyme[2].energy - energyData.withEnzyme[0].energy;
    const activationEnergyWithoutEnzyme =
      energyData.withoutEnzyme[1].energy - energyData.withoutEnzyme[0].energy;

    return (
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <defs>
          <linearGradient id="withEnzymeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="withoutEnzymeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[50, 100, 150, 200, 250].map((e) => (
          <g key={e}>
            <line
              x1={padding}
              y1={yScale(e)}
              x2={width - padding}
              y2={yScale(e)}
              stroke="#334155"
              strokeWidth="1"
              strokeDasharray="4,4"
            />
            <text
              x={padding - 10}
              y={yScale(e) + 4}
              textAnchor="end"
              fill="#94a3b8"
              fontSize="10"
            >
              {e}
            </text>
          </g>
        ))}

        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#475569" strokeWidth="2" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#475569" strokeWidth="2" />

        <path
          d={`${createPath(energyData.withoutEnzyme)} L ${xScale(energyData.withoutEnzyme.length - 1, energyData.withoutEnzyme)} ${height - padding} L ${padding} ${height - padding} Z`}
          fill="url(#withoutEnzymeGradient)"
        />
        <path
          d={createPath(energyData.withoutEnzyme)}
          stroke="#ef4444"
          strokeWidth="2"
          fill="none"
          strokeDasharray="6,4"
        />

        <path
          d={`${createPath(energyData.withEnzyme)} L ${xScale(energyData.withEnzyme.length - 1, energyData.withEnzyme)} ${height - padding} L ${padding} ${height - padding} Z`}
          fill="url(#withEnzymeGradient)"
        />
        <path
          d={createPath(energyData.withEnzyme)}
          stroke="#06b6d4"
          strokeWidth="3"
          fill="none"
        />

        {energyData.withEnzyme.map((point, index) => (
          <g key={`we-${index}`}>
            <circle
              cx={xScale(index, energyData.withEnzyme)}
              cy={yScale(point.energy)}
              r={currentStep === index ? 7 : 5}
              fill={currentStep === index ? "#06b6d4" : "#0891b2"}
              stroke="#0f172a"
              strokeWidth="2"
              className={currentStep === index ? "animate-pulse" : ""}
            />
            <text
              x={xScale(index, energyData.withEnzyme)}
              y={height - padding + 20}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="10"
            >
              {point.label}
            </text>
          </g>
        ))}

        {energyData.withoutEnzyme.map((point, index) => (
          <circle
            key={`woe-${index}`}
            cx={xScale(index, energyData.withoutEnzyme)}
            cy={yScale(point.energy)}
            r="4"
            fill="#ef4444"
            opacity="0.6"
          />
        ))}

        <g transform={`translate(${xScale(1, energyData.withEnzyme) - 10}, ${yScale(145)})`}>
          <path
            d={`M 0,${yScale(100) - yScale(145)} L 0,${yScale(160) - yScale(145)}`}
            stroke="#06b6d4"
            strokeWidth="2"
            markerEnd="url(#arrowDown)"
          />
          <text x="5" y="-5" fill="#06b6d4" fontSize="10" fontWeight="bold">
            {activationEnergyWithEnzyme}
          </text>
        </g>

        <g transform={`translate(${xScale(1, energyData.withEnzyme) + 60}, ${yScale(200)})`}>
          <path
            d={`M 0,${yScale(100) - yScale(200)} L 0,${yScale(220) - yScale(200)}`}
            stroke="#ef4444"
            strokeWidth="2"
            markerEnd="url(#arrowDown)"
          />
          <text x="5" y="-5" fill="#ef4444" fontSize="10" fontWeight="bold">
            {activationEnergyWithoutEnzyme}
          </text>
        </g>

        <text x="10" y="20" fill="#06b6d4" fontSize="11" fontWeight="bold">有酶催化</text>
        <text x="10" y="38" fill="#ef4444" fontSize="11" fontWeight="bold">无酶催化</text>

        <defs>
          <marker id="arrowDown" markerWidth="8" markerHeight="8" refX="4" refY="7" orient="auto">
            <path d="M0,0 L8,0 L4,7 Z" fill="currentColor" />
          </marker>
        </defs>
      </svg>
    );
  };

  return (
    <div className="w-full space-y-6">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-cyan-500/20 p-2 rounded-lg">
              <TrendingDown className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">反应能量变化图</h3>
              <p className="text-slate-400 text-sm">酶降低反应活化能的可视化分析</p>
            </div>
          </div>
          <div className="bg-slate-700/50 px-4 py-2 rounded-lg">
            <span className="text-cyan-400 text-sm font-mono">
              活化能降低: <span className="text-white font-bold">
                {(energyData.withoutEnzyme[1].energy - energyData.withEnzyme[2].energy)} kJ/mol
              </span>
            </span>
          </div>
        </div>

        <div className="bg-slate-950 rounded-xl p-4 flex items-center justify-center overflow-x-auto">
          {renderEnergyGraph()}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800/50 rounded-lg p-4 border border-cyan-500/20">
            <div className="text-cyan-400 text-sm mb-1">有酶催化活化能</div>
            <div className="text-2xl font-bold text-white">
              {energyData.withEnzyme[2].energy - energyData.withEnzyme[0].energy} <span className="text-sm font-normal text-slate-400">kJ/mol</span>
            </div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4 border border-red-500/20">
            <div className="text-red-400 text-sm mb-1">无酶催化活化能</div>
            <div className="text-2xl font-bold text-white">
              {energyData.withoutEnzyme[1].energy - energyData.withoutEnzyme[0].energy} <span className="text-sm font-normal text-slate-400">kJ/mol</span>
            </div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-4 border border-green-500/20">
            <div className="text-green-400 text-sm mb-1">反应速率提升</div>
            <div className="text-2xl font-bold text-white">
              ~10<sup>6</sup>-10<sup>12</sup> <span className="text-sm font-normal text-slate-400">倍</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-purple-500/20 p-2 rounded-lg">
            <Zap className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">酶催化机制详解</h3>
            <p className="text-slate-400 text-sm">酶如何通过多种机制加速化学反应</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {catalysisMechanisms.map((mechanism, index) => (
            <div
              key={index}
              className="bg-slate-800/50 rounded-xl p-5 border border-slate-700 hover:border-slate-600 transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className={`bg-gradient-to-br ${mechanism.color} p-3 rounded-xl shadow-lg flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  <mechanism.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-white mb-2">{mechanism.name}</h4>
                  <p className="text-slate-300 text-sm mb-3 leading-relaxed">{mechanism.description}</p>
                  <div className="bg-slate-900/50 rounded-lg px-3 py-2 inline-block">
                    <span className="text-xs text-slate-400">效果: </span>
                    <span className="text-xs font-medium text-cyan-300">{mechanism.effect}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 shadow-2xl">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="bg-orange-500/20 p-2 rounded-lg">
              <BookOpen className="w-6 h-6 text-orange-400" />
            </div>
            <div className="text-left">
              <h3 className="text-xl font-bold text-white">模型对比与深入分析</h3>
              <p className="text-slate-400 text-sm">锁钥模型 vs 诱导契合模型</p>
            </div>
          </div>
          {showDetails ? (
            <ChevronUp className="w-6 h-6 text-slate-400" />
          ) : (
            <ChevronDown className="w-6 h-6 text-slate-400" />
          )}
        </button>

        {showDetails && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {modelComparisons.map((model, index) => (
                <div
                  key={index}
                  className={cn(
                    'rounded-xl p-5 border transition-all',
                    modelType === model.type
                      ? 'bg-cyan-500/10 border-cyan-500/50'
                      : 'bg-slate-800/50 border-slate-700'
                  )}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center text-white font-bold',
                      model.type === 'lock-key' ? 'bg-cyan-500' : 'bg-purple-500'
                    )}>
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-white">{model.name}</h4>
                      <p className="text-slate-400 text-xs">{model.proposedBy}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <span className="text-slate-400 text-xs uppercase tracking-wider">核心思想</span>
                      <p className="text-white text-sm mt-1">{model.coreIdea}</p>
                    </div>
                    <div>
                      <span className="text-green-400 text-xs uppercase tracking-wider">优点</span>
                      <p className="text-green-300 text-sm mt-1">✓ {model.advantages}</p>
                    </div>
                    <div>
                      <span className="text-orange-400 text-xs uppercase tracking-wider">局限性</span>
                      <p className="text-orange-300 text-sm mt-1">⚠ {model.limitations}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-900/50 rounded-xl p-5 border border-slate-700">
              <h4 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <ArrowRight className="w-5 h-5 text-cyan-400" />
                当前模型分析: {currentModel.name}
              </h4>
              <p className="text-slate-300 text-sm leading-relaxed mb-4">
                {currentModel.description}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-800/50 rounded-lg p-3">
                  <span className="text-slate-400 text-xs uppercase tracking-wider">当前步骤</span>
                  <p className="text-cyan-300 text-sm mt-1 font-medium">
                    {currentModel.steps[Math.min(currentStep, currentModel.steps.length - 1)].title}
                  </p>
                </div>
                <div className="bg-slate-800/50 rounded-lg p-3">
                  <span className="text-slate-400 text-xs uppercase tracking-wider">关键知识点</span>
                  <p className="text-green-300 text-sm mt-1">
                    {currentModel.steps[Math.min(currentStep, currentModel.steps.length - 1)].keyPoint}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
