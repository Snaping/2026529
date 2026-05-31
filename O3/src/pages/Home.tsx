import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Sparkles, Info } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import OzoneMap from '@/components/Map/OzoneMap';
import AnimationPlayer from '@/components/Player/AnimationPlayer';
import AnalysisPanel from '@/components/Analysis/AnalysisPanel';
import PredictionModal from '@/components/Prediction/PredictionModal';
import WarningSystem from '@/components/Alert/WarningSystem';

export default function Home() {
  const loadHistoricalData = useAppStore(state => state.loadHistoricalData);
  const toggleAnalysisPanel = useAppStore(state => state.toggleAnalysisPanel);
  const togglePredictionModal = useAppStore(state => state.togglePredictionModal);
  const historicalData = useAppStore(state => state.historicalData);

  useEffect(() => {
    loadHistoricalData();
  }, [loadHistoricalData]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 p-6 h-screen flex flex-col">
        <header className="flex items-center justify-between mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
              <span className="text-2xl">🌍</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                南极臭氧洞演化
              </h1>
              <p className="text-sm text-slate-400">1979 - 2023 时序数据可视化</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="flex items-center gap-3"
          >
            <button
              onClick={toggleAnalysisPanel}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700/80 rounded-xl text-sm font-medium transition-all border border-slate-700/50 hover:border-slate-600"
            >
              <BarChart3 size={18} />
              数据分析
            </button>
            <button
              onClick={togglePredictionModal}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 rounded-xl text-sm font-medium transition-all shadow-lg shadow-amber-500/20"
            >
              <Sparkles size={18} />
              预测模拟
            </button>
          </motion.div>
        </header>

        <div className="flex-1 flex gap-6 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 flex flex-col gap-6"
          >
            <div className="flex-1 flex items-center justify-center">
              <OzoneMap width={550} height={550} />
            </div>

            <AnimationPlayer />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="w-80 flex flex-col gap-4"
          >
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <div className="flex items-center gap-2 mb-3">
                <Info size={16} className="text-cyan-400" />
                <span className="text-sm font-medium text-slate-300">关于臭氧洞</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                臭氧层空洞是指南极上空臭氧层严重损耗的区域。
                臭氧浓度低于220多布森单位(DU)的区域被定义为"空洞"。
              </p>
            </div>

            {historicalData.length > 0 && <WarningSystem />}
          </motion.div>
        </div>
      </div>

      <AnalysisPanel />
      <PredictionModal />
    </div>
  );
}
