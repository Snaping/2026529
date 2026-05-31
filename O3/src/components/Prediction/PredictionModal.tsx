import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Play, Eye, EyeOff } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { getScenarioPresets, getDefaultPredictionParams } from '@/utils/prediction';
import { END_YEAR } from '@/types/ozone';

export default function PredictionModal() {
  const showPredictionModal = useAppStore(state => state.showPredictionModal);
  const togglePredictionModal = useAppStore(state => state.togglePredictionModal);
  const predictionParams = useAppStore(state => state.predictionParams);
  const setPredictionParams = useAppStore(state => state.setPredictionParams);
  const runPrediction = useAppStore(state => state.runPrediction);
  const isPredicting = useAppStore(state => state.isPredicting);
  const predictionResults = useAppStore(state => state.predictionResults);
  const showPredictionOnMap = useAppStore(state => state.showPredictionOnMap);
  const setShowPredictionOnMap = useAppStore(state => state.setShowPredictionOnMap);
  const setCurrentYear = useAppStore(state => state.setCurrentYear);
  const setIsPlaying = useAppStore(state => state.setIsPlaying);

  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);

  const scenarios = [
    { id: 'optimistic', label: '乐观情景', icon: '🌱', desc: '严格执行环保政策' },
    { id: 'baseline', label: '基准情景', icon: '📊', desc: '按当前趋势发展' },
    { id: 'pessimistic', label: '悲观情景', icon: '⚠️', desc: '环保措施松懈' },
  ];

  const handleScenarioSelect = (scenarioId: string) => {
    setSelectedScenario(scenarioId);
    const presets = getScenarioPresets();
    setPredictionParams(presets[scenarioId]);
  };

  const handleRunPrediction = () => {
    runPrediction();
  };

  const handleShowOnMap = () => {
    if (predictionResults.length > 0) {
      setShowPredictionOnMap(!showPredictionOnMap);
      if (!showPredictionOnMap) {
        setCurrentYear(END_YEAR + 1);
        setIsPlaying(false);
      }
    }
  };

  const handleReset = () => {
    setSelectedScenario(null);
    setPredictionParams(getDefaultPredictionParams());
  };

  if (!showPredictionModal) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={togglePredictionModal}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={e => e.stopPropagation()}
          className="bg-slate-900 rounded-2xl border border-slate-700/50 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
        >
          <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                <Sparkles className="text-white" size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">预测模拟</h2>
                <p className="text-sm text-slate-400">设置参数，模拟未来臭氧层变化</p>
              </div>
            </div>
            <button
              onClick={togglePredictionModal}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            <div className="mb-6">
              <h3 className="text-sm font-medium text-slate-300 mb-3">快速选择情景</h3>
              <div className="grid grid-cols-3 gap-3">
                {scenarios.map(scenario => (
                  <button
                    key={scenario.id}
                    onClick={() => handleScenarioSelect(scenario.id)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      selectedScenario === scenario.id
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-slate-700 bg-slate-800/50 hover:border-slate-600'
                    }`}
                  >
                    <div className="text-2xl mb-2">{scenario.icon}</div>
                    <div className="font-medium text-white text-sm">{scenario.label}</div>
                    <div className="text-xs text-slate-400">{scenario.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-slate-300">自定义参数</h3>
                <button
                  onClick={handleReset}
                  className="text-xs text-cyan-400 hover:text-cyan-300"
                >
                  重置默认
                </button>
              </div>
              <div className="space-y-5">
                <ParameterSlider
                  label="CFC 排放系数"
                  value={predictionParams.cfcEmissionRate}
                  min={0}
                  max={2}
                  step={0.1}
                  onChange={v => {
                    setSelectedScenario(null);
                    setPredictionParams({ cfcEmissionRate: v });
                  }}
                  unit="x"
                  desc="数值越高表示排放越多"
                />
                <ParameterSlider
                  label="温度影响因子"
                  value={predictionParams.temperatureFactor}
                  min={0.8}
                  max={1.2}
                  step={0.01}
                  onChange={v => {
                    setSelectedScenario(null);
                    setPredictionParams({ temperatureFactor: v });
                  }}
                  unit="x"
                  desc="全球变暖对臭氧层的影响"
                />
                <ParameterSlider
                  label="大气环流因子"
                  value={predictionParams.circulationFactor}
                  min={0.8}
                  max={1.2}
                  step={0.01}
                  onChange={v => {
                    setSelectedScenario(null);
                    setPredictionParams({ circulationFactor: v });
                  }}
                  unit="x"
                  desc="极地涡旋强度变化"
                />
                <ParameterSlider
                  label="修复措施力度"
                  value={predictionParams.recoveryEffort}
                  min={0}
                  max={1}
                  step={0.05}
                  onChange={v => {
                    setSelectedScenario(null);
                    setPredictionParams({ recoveryEffort: v });
                  }}
                  unit="%"
                  desc="环保政策执行力度"
                />
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="text-xs text-slate-400 mb-1 block">起始年份</label>
                    <input
                      type="number"
                      value={predictionParams.startYear}
                      onChange={e => setPredictionParams({ startYear: parseInt(e.target.value) })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-slate-400 mb-1 block">结束年份</label>
                    <input
                      type="number"
                      value={predictionParams.endYear}
                      onChange={e => setPredictionParams({ endYear: parseInt(e.target.value) })}
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {predictionResults.length > 0 && (
              <div className="mb-6 p-4 bg-slate-800/50 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-slate-300">预测结果</h3>
                  <span className="text-xs text-green-400">✓ 已生成 {predictionResults.length} 年数据</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-slate-900/50 rounded-lg p-3">
                    <div className="text-slate-500 text-xs">最终年份面积</div>
                    <div className="text-orange-400 font-mono font-bold text-lg">
                      {predictionResults[predictionResults.length - 1].predicted.stats.holeArea} M km²
                    </div>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-3">
                    <div className="text-slate-500 text-xs">预测置信度</div>
                    <div className="text-cyan-400 font-mono font-bold text-lg">
                      {predictionResults[predictionResults.length - 1].confidence}%
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-slate-700/50 flex gap-3">
            <button
              onClick={handleRunPrediction}
              disabled={isPredicting}
              className="flex-1 py-3 px-6 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isPredicting ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                  />
                  模拟计算中...
                </>
              ) : (
                <>
                  <Play size={18} />
                  运行预测
                </>
              )}
            </button>
            <button
              onClick={handleShowOnMap}
              disabled={predictionResults.length === 0}
              className={`py-3 px-6 font-medium rounded-xl transition-all flex items-center gap-2 ${
                predictionResults.length === 0
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : showPredictionOnMap
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {showPredictionOnMap ? <EyeOff size={18} /> : <Eye size={18} />}
              {showPredictionOnMap ? '隐藏预测' : '显示在地图'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function ParameterSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  unit,
  desc,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  unit: string;
  desc: string;
}) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div>
          <span className="text-sm text-slate-300">{label}</span>
          <p className="text-xs text-slate-500">{desc}</p>
        </div>
        <span className="font-mono text-cyan-400 font-bold">
          {value.toFixed(step < 0.1 ? 2 : 1)}{unit}
        </span>
      </div>
      <div className="relative h-2 bg-slate-800 rounded-full">
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
          style={{ width: `${percentage}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg -ml-2 pointer-events-none"
          style={{ left: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
