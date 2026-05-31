import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { motion } from 'framer-motion';
import { X, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { END_YEAR, START_YEAR } from '@/types/ozone';
import { calculateTrend, calculateYearlyChange } from '@/utils/statistics';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AnalysisPanel() {
  const showAnalysisPanel = useAppStore(state => state.showAnalysisPanel);
  const toggleAnalysisPanel = useAppStore(state => state.toggleAnalysisPanel);
  const historicalData = useAppStore(state => state.historicalData);
  const predictionResults = useAppStore(state => state.predictionResults);
  const showPredictionOnMap = useAppStore(state => state.showPredictionOnMap);
  const activeTab = useAppStore(state => state.activeTab);
  const setActiveTab = useAppStore(state => state.setActiveTab);

  const chartData = useMemo(() => {
    const labels = historicalData.map(d => d.year.toString());
    const holeAreaData = historicalData.map(d => d.stats.holeArea);
    const minConcData = historicalData.map(d => d.stats.minConcentration);
    const avgConcData = historicalData.map(d => d.stats.avgConcentration);

    let predictionLabels: string[] = [];
    let predictionHoleArea: number[] = [];
    let predictionMinConc: number[] = [];

    if (showPredictionOnMap && predictionResults.length > 0) {
      predictionLabels = predictionResults.map(p => p.year.toString());
      predictionHoleArea = predictionResults.map(p => p.predicted.stats.holeArea);
      predictionMinConc = predictionResults.map(p => p.predicted.stats.minConcentration);
    }

    return {
      labels: [...labels, ...predictionLabels],
      datasets: [
        {
          label: '臭氧洞面积 (百万km²)',
          data: [...holeAreaData, ...predictionHoleArea],
          borderColor: '#f97316',
          backgroundColor: 'rgba(249, 115, 22, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          borderWidth: 2,
          segment: {
            borderColor: ctx => ctx.p0.parsed.x > END_YEAR - START_YEAR ? 'rgba(251, 191, 36, 0.5)' : undefined,
          },
        },
        {
          label: '最低浓度 (DU)',
          data: [...minConcData, ...predictionMinConc],
          borderColor: '#ef4444',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          borderWidth: 2,
          yAxisID: 'y1',
        },
        {
          label: '平均浓度 (DU)',
          data: avgConcData,
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          borderWidth: 2,
          yAxisID: 'y1',
        },
      ],
    };
  }, [historicalData, predictionResults, showPredictionOnMap]);

  const chartOptions = {
    responsive: true,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        labels: {
          color: '#94a3b8',
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleColor: '#f1f5f9',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(100, 116, 139, 0.2)',
        },
        ticks: {
          color: '#64748b',
          maxTicksLimit: 10,
        },
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: '面积 (百万km²)',
          color: '#94a3b8',
        },
        grid: {
          color: 'rgba(100, 116, 139, 0.2)',
        },
        ticks: {
          color: '#64748b',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: '浓度 (DU)',
          color: '#94a3b8',
        },
        grid: {
          drawOnChartArea: false,
        },
        ticks: {
          color: '#64748b',
        },
      },
      },
    };

  const stats = useMemo(() => {
    if (historicalData.length === 0) return null;

    const holeAreaData = historicalData.map(d => d.stats.holeArea);
    const minConcData = historicalData.map(d => d.stats.minConcentration);

    const holeAreaTrend = calculateTrend(holeAreaData);
    const minConcTrend = calculateTrend(minConcData);

    const latestData = historicalData[historicalData.length - 1];
    const previousData = historicalData[historicalData.length - 2];

    return {
      maxHoleArea: Math.max(...holeAreaData),
      minHoleArea: Math.min(...holeAreaData),
      avgHoleArea: holeAreaData.reduce((a, b) => a + b, 0) / holeAreaData.length,
      holeAreaTrend,
      minConcTrend,
      latestHoleAreaChange: previousData
        ? calculateYearlyChange(latestData.stats.holeArea, previousData.stats.holeArea)
        : 0,
    };
  }, [historicalData]);

  if (!showAnalysisPanel) return null;

  const tabs = [
    { id: 'overview', label: '概览' },
    { id: 'trends', label: '趋势' },
  ];

  return (
    <motion.div
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      className="fixed right-0 top-0 h-full w-96 bg-slate-900/95 backdrop-blur-xl border-l border-slate-700/50 shadow-2xl z-50 overflow-hidden flex flex-col"
    >
      <div className="p-6 border-b border-slate-700/50 flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">数据分析</h2>
        <button
          onClick={toggleAnalysisPanel}
          className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="flex gap-2 p-4">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-cyan-500 text-white'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <StatCard
                label="最大臭氧洞"
                value={`${stats.maxHoleArea.toFixed(1)} M km²`}
                trend={stats.holeAreaTrend.trend === 'increasing' ? 'up' : stats.holeAreaTrend.trend === 'decreasing' ? 'down' : 'stable'}
              />
              <StatCard
                label="最小臭氧洞"
                value={`${stats.minHoleArea.toFixed(1)} M km²`}
                trend="stable"
              />
              <StatCard
                label="平均面积"
                value={`${stats.avgHoleArea.toFixed(1)} M km²`}
                trend="stable"
              />
              <StatCard
                label="年度变化"
                value={`${stats.latestHoleAreaChange > 0 ? '+' : ''}${stats.latestHoleAreaChange.toFixed(1)}%`}
                trend={stats.latestHoleAreaChange > 0 ? 'up' : stats.latestHoleAreaChange < 0 ? 'down' : 'stable'}
              />
            </div>

            <div className="bg-slate-800/50 rounded-xl p-4">
              <h3 className="text-sm font-medium text-slate-300 mb-3">趋势分析</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">臭氧洞面积趋势</span>
                  <div className="flex items-center gap-2">
                    {stats.holeAreaTrend.trend === 'increasing' && (
                      <TrendingUp className="text-orange-500" size={16} />
                    )}
                    {stats.holeAreaTrend.trend === 'decreasing' && (
                      <TrendingDown className="text-green-500" size={16} />
                    )}
                    {stats.holeAreaTrend.trend === 'stable' && (
                      <Minus className="text-slate-500" size={16} />
                    )}
                    <span className={`text-sm font-medium ${
                      stats.holeAreaTrend.trend === 'increasing' ? 'text-orange-500' :
                      stats.holeAreaTrend.trend === 'decreasing' ? 'text-green-500' :
                      'text-slate-500'
                    }`}>
                      {stats.holeAreaTrend.trend === 'increasing' ? '扩大中' :
                       stats.holeAreaTrend.trend === 'decreasing' ? '缩小中' : '稳定'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-400">最低浓度趋势</span>
                  <div className="flex items-center gap-2">
                    {stats.minConcTrend.trend === 'increasing' && (
                      <TrendingUp className="text-green-500" size={16} />
                    )}
                    {stats.minConcTrend.trend === 'decreasing' && (
                      <TrendingDown className="text-red-500" size={16} />
                    )}
                    {stats.minConcTrend.trend === 'stable' && (
                      <Minus className="text-slate-500" size={16} />
                    )}
                    <span className={`text-sm font-medium ${
                      stats.minConcTrend.trend === 'increasing' ? 'text-green-500' :
                       stats.minConcTrend.trend === 'decreasing' ? 'text-red-500' : 'text-slate-500'
                    }`}>
                      {stats.minConcTrend.trend === 'increasing' ? '上升中' :
                       stats.minConcTrend.trend === 'decreasing' ? '下降中' : '稳定'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl p-4">
              <h3 className="text-sm font-medium text-slate-300 mb-3">关键发现</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>2000年记录到最大臭氧洞面积</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>蒙特利尔议定书生效后破坏速度减缓</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>2016年后观察到恢复迹象</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="space-y-6">
            <div className="bg-slate-800/50 rounded-xl p-4">
              <h3 className="text-sm font-medium text-slate-300 mb-4">历史趋势图表</h3>
              <div className="h-64">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-xl p-4">
              <h3 className="text-sm font-medium text-slate-300 mb-3">数据解读</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <span className="text-orange-400">•</span>
                  <span>橙色线表示臭氧洞面积变化</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400">•</span>
                  <span>红色线表示最低臭氧浓度</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>青色线表示平均臭氧浓度</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-400">•</span>
                  <span>虚线部分为预测数据（如果启用）</span>
                </li>
              </ul>
            </div>
          </div>
          )}
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, trend }: { label: string; value: string; trend: 'up' | 'down' | 'stable' }) {
  return (
    <div className="bg-slate-800/50 rounded-xl p-4">
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold text-white">{value}</span>
        {trend === 'up' && <TrendingUp className="text-orange-500" size={16} />}
        {trend === 'down' && <TrendingDown className="text-green-500" size={16} />}
        {trend === 'stable' && <Minus className="text-slate-500" size={16} />}
      </div>
    </div>
  );
}
