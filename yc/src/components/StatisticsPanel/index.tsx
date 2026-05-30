import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { useExperimentStore } from '../../store/useExperimentStore';
import { formatRatio } from '../../utils/genetics';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';

export default function StatisticsPanel() {
  const { result, selectedTrait, animation } = useExperimentStore();

  if (!result) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-bio-green-600" />
          统计分析
        </h3>
        <div className="flex flex-col items-center justify-center h-48 text-gray-400">
          <BarChart3 className="w-12 h-12 mb-2" />
          <p>暂无数据</p>
        </div>
      </div>
    );
  }

  const phenotypeData = Object.entries(result.phenotypeRatio).map(([name, value]) => ({
    name,
    value,
    fill: name === selectedTrait.dominantTrait ? selectedTrait.dominantColor : selectedTrait.recessiveColor,
  }));

  const genotypeData = Object.entries(result.genotypeRatio).map(([name, value]) => ({
    name,
    value,
  }));

  const isComplete = animation.filledCells.size === result.punnettSquare.flat().length;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-bio-green-600" />
        统计分析
      </h3>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isComplete ? { opacity: 1, y: 0 } : { opacity: 0.3, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-bio-green-50 rounded-xl p-4"
        >
          <h4 className="text-sm font-semibold text-bio-green-800 mb-3 flex items-center gap-2">
            <PieChartIcon className="w-4 h-4" />
            表现型分离比
          </h4>
          <div className="text-xl font-bold text-bio-green-700 mb-3">
            {formatRatio(result.phenotypeRatio)}
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={phenotypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={800}
                >
                  {phenotypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isComplete ? { opacity: 1, y: 0 } : { opacity: 0.3, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-blue-50 rounded-xl p-4"
        >
          <h4 className="text-sm font-semibold text-blue-800 mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            基因型比例
          </h4>
          <div className="text-lg font-bold text-blue-700 mb-3">
            {formatRatio(result.genotypeRatio)}
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={genotypeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#374151' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#374151' }} />
                <Tooltip />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} animationDuration={800}>
                  {genotypeData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.name.includes(selectedTrait.dominantAllele.toUpperCase()) && entry.name.includes(selectedTrait.recessiveAllele)
                        ? '#60a5fa'
                        : entry.name.includes(selectedTrait.recessiveAllele + selectedTrait.recessiveAllele)
                          ? '#93c5fd'
                          : '#3b82f6'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isComplete ? { opacity: 1, y: 0 } : { opacity: 0.3, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="grid grid-cols-2 gap-4"
        >
          <div className="bg-amber-50 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-amber-600">
              {Object.keys(result.genotypeRatio).length}
            </div>
            <div className="text-sm text-amber-700 mt-1">基因型种类</div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-purple-600">
              {Object.keys(result.phenotypeRatio).length}
            </div>
            <div className="text-sm text-purple-700 mt-1">表现型种类</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
