import { useState } from 'react';
import { useSleepStore } from '../store/useSleepStore';
import { typicalDreams } from '../data/dreamDetails';
import { Brain, Sparkles, Heart, MessageCircle, ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import { SleepStageId, TypicalDream } from '../types/sleep';

const DreamDetailCard = ({ dream, isExpanded, onToggle }: { dream: TypicalDream; isExpanded: boolean; onToggle: () => void }) => {
  return (
    <div className={`bg-slate-700/50 rounded-lg transition-all duration-300 ${isExpanded ? 'ring-1 ring-purple-500/50' : ''}`}>
      <button
        onClick={onToggle}
        className="w-full p-3 flex items-start gap-3 cursor-pointer text-left"
      >
        <span className="text-xl mt-0.5 shrink-0">{dream.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-white">{dream.name}</div>
          <div className="text-xs text-slate-400">{dream.brief}</div>
        </div>
        <div className="shrink-0 mt-1">
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-purple-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </div>
      </button>

      {isExpanded && (
        <div className="px-3 pb-4 space-y-3 animate-fadeIn">
          <div className="border-t border-slate-600/50 pt-3">
            <p className="text-slate-300 text-sm leading-relaxed">{dream.description}</p>
          </div>

          <div className="p-3 bg-purple-900/20 rounded-lg border border-purple-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-medium text-purple-300">心理学分析</span>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">{dream.psychologicalAnalysis}</p>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-medium text-cyan-300">常见场景</span>
            </div>
            <ul className="space-y-1">
              {dream.commonScenarios.map((scenario, i) => (
                <li key={i} className="text-xs text-slate-400 flex items-start gap-2">
                  <span className="text-cyan-500 mt-1">•</span>
                  <span>{scenario}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-pink-400" />
              <span className="text-xs text-slate-400">情绪基调:</span>
            </div>
            <span className="text-xs text-pink-300">{dream.emotionalTone}</span>
          </div>

          <div className="p-3 bg-gradient-to-r from-indigo-900/20 to-purple-900/20 rounded-lg border border-indigo-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-medium text-amber-300">解析建议</span>
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">{dream.interpretation}</p>
          </div>
        </div>
      )}
    </div>
  );
};

const DreamAnalysis = () => {
  const { currentStage } = useSleepStore();
  const { dreamInfo } = currentStage;
  const [expandedDream, setExpandedDream] = useState<string | null>(null);

  const dreams = typicalDreams[currentStage.id as SleepStageId] || [];

  const handleToggle = (dreamName: string) => {
    setExpandedDream(expandedDream === dreamName ? null : dreamName);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50 h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-400" />
          梦境解析
        </h3>
        <span
          className="px-3 py-1 rounded-full text-sm font-medium"
          style={{ backgroundColor: `${currentStage.color}30`, color: currentStage.color }}
        >
          {dreamInfo.dreamType}
        </span>
      </div>

      {dreamInfo.hasDreams ? (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {dreamInfo.characteristics.map((char, index) => (
              <span
                key={index}
                className="px-3 py-1.5 bg-purple-500/20 text-purple-300 rounded-full text-sm border border-purple-500/30"
              >
                {char}
              </span>
            ))}
          </div>

          <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
            <div className="flex items-center gap-2 mb-3">
              <MessageCircle className="w-5 h-5 text-blue-400" />
              <h4 className="font-medium text-white">梦境分析</h4>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              {dreamInfo.analysis}
            </p>
          </div>

          <div className="p-4 bg-gradient-to-br from-purple-900/30 to-indigo-900/30 rounded-xl border border-purple-500/30">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-5 h-5 text-purple-400" />
              <h4 className="font-medium text-white">心理学意义</h4>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              {dreamInfo.psychologicalMeaning}
            </p>
          </div>

          {dreams.length > 0 && (
            <div className="p-4 bg-slate-800/50 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Heart className="w-5 h-5 text-pink-400" />
                <h4 className="font-medium text-white">典型梦境示例</h4>
                <span className="text-xs text-slate-500 ml-auto">点击查看详情</span>
              </div>
              <div className="space-y-2">
                {dreams.map((dream) => (
                  <DreamDetailCard
                    key={dream.name}
                    dream={dream}
                    isExpanded={expandedDream === dream.name}
                    onToggle={() => handleToggle(dream.name)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 text-center">
          <div className="w-16 h-16 mb-4 rounded-full bg-slate-800 flex items-center justify-center">
            <Brain className="w-8 h-8 text-slate-600" />
          </div>
          <p className="text-slate-400">
            当前阶段没有梦境活动
          </p>
          <p className="text-slate-500 text-sm mt-2">
            大脑处于清醒状态，意识主导思维
          </p>
        </div>
      )}
    </div>
  );
};

export default DreamAnalysis;
