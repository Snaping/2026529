import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Shield, TrendingUp, Info } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { assessRisk, getRiskColor, getRiskLabel } from '@/utils/statistics';
import { END_YEAR } from '@/types/ozone';

export default function WarningSystem() {
  const currentData = useAppStore(state => state.getCurrentData());
  const currentYear = useAppStore(state => state.currentYear);
  const predictionResults = useAppStore(state => state.predictionResults);
  const showPredictionOnMap = useAppStore(state => state.showPredictionOnMap);
  const historicalData = useAppStore(state => state.historicalData);

  const currentRisk = useMemo(() => {
    if (!currentData) return null;
    return assessRisk(currentData.stats);
  }, [currentData]);

  const futureWarnings = useMemo(() => {
    if (!showPredictionOnMap || predictionResults.length === 0) return [];

    const warnings = predictionResults
      .filter(p => p.riskLevel === 'high' || p.riskLevel === 'critical')
      .slice(0, 5);

    return warnings;
  }, [predictionResults, showPredictionOnMap]);

  const recoveryProjection = useMemo(() => {
    if (predictionResults.length === 0) return null;

    const recoveryYear = predictionResults.find(p => p.predicted.stats.holeArea < 15);
    const fullRecoveryYear = predictionResults.find(p => p.predicted.stats.holeArea < 5);

    return {
      moderateRecovery: recoveryYear?.year || null,
      fullRecovery: fullRecoveryYear?.year || null,
    };
  }, [predictionResults]);

  const historicalComparison = useMemo(() => {
    if (!currentData || historicalData.length === 0) return null;

    const baselineYear = 2000;
    const baselineData = historicalData.find(d => d.year === baselineYear);
    if (!baselineData) return null;

    const areaChange = ((currentData.stats.holeArea - baselineData.stats.holeArea) / baselineData.stats.holeArea) * 100;

    return {
      comparedYear: baselineYear,
      areaChange: Math.round(areaChange * 10) / 10,
      isImproved: areaChange < 0,
    };
  }, [currentData, historicalData]);

  if (!currentRisk) return null;

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={`p-4 rounded-xl border ${
          currentRisk === 'critical' ? 'bg-red-500/10 border-red-500/30' :
          currentRisk === 'high' ? 'bg-orange-500/10 border-orange-500/30' :
          currentRisk === 'medium' ? 'bg-amber-500/10 border-amber-500/30' :
          'bg-green-500/10 border-green-500/30'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: getRiskColor(currentRisk) + '20' }}
          >
            {currentRisk === 'critical' || currentRisk === 'high' ? (
              <AlertTriangle style={{ color: getRiskColor(currentRisk) }} size={20} />
            ) : (
              <Shield style={{ color: getRiskColor(currentRisk) }} size={20} />
            )}
          </div>
          <div>
            <div className="text-sm text-slate-400">当前风险等级</div>
            <div className="font-bold" style={{ color: getRiskColor(currentRisk) }}>
              {getRiskLabel(currentRisk)}
            </div>
          </div>
        </div>
      </motion.div>

      {historicalComparison && currentYear <= END_YEAR && (
        <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp size={16} className="text-slate-400" />
            <span className="text-sm text-slate-400">与 {historicalComparison.comparedYear} 年对比</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`font-bold ${historicalComparison.isImproved ? 'text-green-400' : 'text-red-400'}`}>
              {historicalComparison.isImproved ? '' : '+'}{historicalComparison.areaChange}%
            </span>
            <span className="text-sm text-slate-500">
              臭氧洞面积 {historicalComparison.isImproved ? '缩小' : '扩大'}
            </span>
          </div>
        </div>
      )}

      <AnimatePresence>
        {futureWarnings.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4 rounded-xl bg-red-500/10 border border-red-500/30"
          >
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="text-red-400" size={16} />
              <span className="text-sm font-medium text-red-400">未来预警</span>
            </div>
            <div className="space-y-2">
              {futureWarnings.map(warning => (
                <div
                  key={warning.year}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-slate-400">{warning.year} 年</span>
                  <span
                    className="font-medium"
                    style={{ color: getRiskColor(warning.riskLevel) }}
                  >
                    {getRiskLabel(warning.riskLevel)} - {warning.predicted.stats.holeArea} M km²
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {recoveryProjection && (recoveryProjection.moderateRecovery || recoveryProjection.fullRecovery) && (
        <div className="p-4 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
          <div className="flex items-center gap-2 mb-3">
            <Info className="text-cyan-400" size={16} />
            <span className="text-sm font-medium text-cyan-400">恢复预测</span>
          </div>
          <div className="space-y-2 text-sm">
            {recoveryProjection.moderateRecovery && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400">中度恢复 (面积 小于 15M km²)</span>
                <span className="font-mono text-cyan-400 font-bold">
                  ~{recoveryProjection.moderateRecovery} 年
                </span>
              </div>
            )}
            {recoveryProjection.fullRecovery && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400">基本恢复 (面积 小于 5M km²)</span>
                <span className="font-mono text-green-400 font-bold">
                  ~{recoveryProjection.fullRecovery} 年
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
        <div className="flex items-center gap-2 mb-2">
          <Shield size={16} className="text-slate-400" />
          <span className="text-sm text-slate-400">保护建议</span>
        </div>
        <ul className="space-y-1 text-sm text-slate-500">
          <li>• 减少使用含氟氯化碳(CFCs)产品</li>
          <li>• 支持环保政策制定与执行</li>
          <li>• 提高环保意识，传播科学知识</li>
        </ul>
      </div>
    </div>
  );
}
