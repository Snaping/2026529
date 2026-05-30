import React from 'react';
import { Lock, Handshake, Target, Gauge, Settings, RefreshCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EnzymeModelType, enzymeModels } from './EnzymeAnimation';

interface ModelSelectorProps {
  selectedModel: EnzymeModelType;
  onModelChange: (model: EnzymeModelType) => void;
}

const modelIcons: Record<EnzymeModelType, React.ReactNode> = {
  'lock-key': <Lock className="w-5 h-5" />,
  'induced-fit': <Handshake className="w-5 h-5" />,
  'competitive-inhibition': <Target className="w-5 h-5" />,
  'non-competitive-inhibition': <Gauge className="w-5 h-5" />,
  'allosteric-regulation': <Settings className="w-5 h-5" />,
  'feedback-inhibition': <RefreshCcw className="w-5 h-5" />,
};

const modelColors: Record<EnzymeModelType, string> = {
  'lock-key': 'from-cyan-500 to-blue-500',
  'induced-fit': 'from-purple-500 to-pink-500',
  'competitive-inhibition': 'from-red-500 to-orange-500',
  'non-competitive-inhibition': 'from-amber-500 to-yellow-500',
  'allosteric-regulation': 'from-green-500 to-emerald-500',
  'feedback-inhibition': 'from-violet-500 to-indigo-500',
};

export default function ModelSelector({ selectedModel, onModelChange }: ModelSelectorProps) {
  return (
    <div className="w-full">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 shadow-2xl">
        <h3 className="text-xl font-bold text-white mb-4">选择酶催化反应类型</h3>
        <p className="text-slate-400 text-sm mb-6">
          探索不同的酶催化机制，从经典模型到复杂的调节系统
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {enzymeModels.map((model) => (
            <button
              key={model.type}
              onClick={() => onModelChange(model.type)}
              className={cn(
                'group relative p-4 rounded-xl border-2 transition-all duration-300 text-left',
                selectedModel === model.type
                  ? 'border-cyan-500 bg-cyan-500/10 scale-105 shadow-lg shadow-cyan-500/20'
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-600 hover:bg-slate-700/50'
              )}
            >
              <div className={cn(
                'w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-3 transition-transform group-hover:scale-110',
                modelColors[model.type]
              )}>
                <span className="text-white">
                  {modelIcons[model.type]}
                </span>
              </div>

              <h4 className={cn(
                'font-semibold text-sm mb-1 transition-colors',
                selectedModel === model.type ? 'text-cyan-300' : 'text-white group-hover:text-slate-200'
              )}>
                {model.name}
              </h4>

              <p className="text-xs text-slate-400 line-clamp-2">
                {model.description}
              </p>

              {selectedModel === model.type && (
                <div className="absolute top-2 right-2 w-3 h-3 rounded-full bg-cyan-500 animate-pulse" />
              )}
            </button>
          ))}
        </div>

        <div className="mt-6 p-4 bg-slate-900/50 rounded-xl border border-slate-700">
          <h4 className="text-sm font-semibold text-white mb-2">💡 学习提示</h4>
          <p className="text-sm text-slate-400">
            点击不同的模型卡片，观察动画演示。注意对比<strong className="text-cyan-400">锁钥模型</strong>和<strong className="text-purple-400">诱导契合模型</strong>的区别，
            以及各种<strong className="text-orange-400">抑制作用</strong>和<strong className="text-green-400">调节机制</strong>的特点。
            配合右侧的能量变化图和催化机制分析，深入理解酶的作用原理。
          </p>
        </div>
      </div>
    </div>
  );
}
