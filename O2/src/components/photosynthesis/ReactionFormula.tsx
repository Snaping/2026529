import React from 'react';
import { usePhotosynthesisStore } from '../../store/usePhotosynthesisStore';
import { REACTION_EQUATIONS } from '../../types/photosynthesis';
import { BookOpen, Sun, Moon, Sparkles } from 'lucide-react';

export const ReactionFormula: React.FC = () => {
  const { activeEquationId, setActiveEquation, animation } = usePhotosynthesisStore();

  const getStageIcon = (stage: string) => {
    switch (stage) {
      case 'light':
        return <Sun className="w-4 h-4 text-yellow-500" />;
      case 'dark':
        return <Moon className="w-4 h-4 text-indigo-500" />;
      default:
        return <Sparkles className="w-4 h-4 text-green-500" />;
    }
  };

  const getStageLabel = (stage: string) => {
    switch (stage) {
      case 'light':
        return '光反应';
      case 'dark':
        return '暗反应';
      default:
        return '总反应';
    }
  };

  const getStageColor = (stage: string, isActive: boolean) => {
    if (isActive) {
      switch (stage) {
        case 'light':
          return 'from-yellow-100 to-amber-100 border-yellow-400';
        case 'dark':
          return 'from-indigo-100 to-purple-100 border-indigo-400';
        default:
          return 'from-green-100 to-emerald-100 border-green-400';
      }
    }
    return 'from-white to-gray-50 border-gray-200 hover:border-gray-300';
  };

  const activeEquation = REACTION_EQUATIONS.find((eq) => eq.id === activeEquationId);

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-white/50">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-blue-500" />
        化学反应方程式
      </h3>

      <div className="flex flex-wrap gap-2 mb-4">
        {REACTION_EQUATIONS.map((equation) => (
          <button
            key={equation.id}
            onClick={() => setActiveEquation(equation.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
              activeEquationId === equation.id
                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30 scale-105'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {getStageIcon(equation.stage)}
            {getStageLabel(equation.stage)}
          </button>
        ))}
      </div>

      {activeEquation && (
        <div
          className={`p-4 rounded-xl border-2 bg-gradient-to-br transition-all duration-300 ${getStageColor(
            activeEquation.stage,
            true
          )}`}
        >
          <div className="flex items-center gap-2 mb-3">
            {getStageIcon(activeEquation.stage)}
            <h4 className="font-bold text-gray-800">{activeEquation.name}</h4>
          </div>

          <div className="bg-white/70 rounded-lg p-4 mb-3">
            <p className="text-xl font-mono font-bold text-center text-gray-900 tracking-wide">
              {activeEquation.equation}
            </p>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            {activeEquation.description}
          </p>

          {activeEquation.stage === 'light' && animation.timeOfDay === 'night' && (
            <div className="mt-3 p-2 bg-amber-100 rounded-lg flex items-center gap-2">
              <Moon className="w-4 h-4 text-amber-600" />
              <span className="text-xs text-amber-700">
                夜间没有光照，光反应无法进行
              </span>
            </div>
          )}

          {activeEquation.stage === 'dark' && animation.currentStage === 'light' && (
            <div className="mt-3 p-2 bg-blue-100 rounded-lg flex items-center gap-2">
              <Sun className="w-4 h-4 text-blue-600" />
              <span className="text-xs text-blue-700">
                当前仅展示光反应阶段，暗反应已暂停
              </span>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
        <h5 className="text-sm font-bold text-gray-700 mb-2">💡 光合作用小知识</h5>
        <p className="text-xs text-gray-600 leading-relaxed">
          光合作用是绿色植物利用光能，将二氧化碳和水转化为有机物（葡萄糖），
          并释放氧气的过程。光反应需要光照，在类囊体膜上进行；
          暗反应不需要光照，在叶绿体基质中进行，但需要光反应提供的 ATP 和 NADPH。
        </p>
      </div>
    </div>
  );
};
