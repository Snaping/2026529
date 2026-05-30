import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, Leaf, Droplets, Thermometer, BarChart3 } from 'lucide-react';
import { useClimateStore } from '../store/useClimateStore';
import { TemperatureChart, PrecipitationChart, BiodiversityChart, VegetationHeightChart } from '../components/Charts/ClimateCharts';
import { climateZones } from '../data/climateZones';

const Analysis = () => {
  const { setCurrentView } = useClimateStore();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full h-full overflow-y-auto p-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setCurrentView('globe')}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white/70" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-white">气候与植被特征分析</h1>
            <p className="text-white/60 text-sm">深入了解各气候带的生态特征与数据对比</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { icon: Thermometer, label: '温度跨度', value: '-60°C ~ 45°C', color: 'text-orange-400' },
            { icon: Droplets, label: '降水跨度', value: '0 ~ 4000mm', color: 'text-blue-400' },
            { icon: Leaf, label: '气候带数量', value: '8个', color: 'text-green-400' },
            { icon: BarChart3, label: '数据分析', value: '4维度', color: 'text-purple-400' }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-panel p-4"
            >
              <item.icon className={`w-6 h-6 ${item.color} mb-2`} />
              <div className="text-2xl font-bold text-white">{item.value}</div>
              <div className="text-sm text-white/60">{item.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <TemperatureChart />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <PrecipitationChart />
          </motion.div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <BiodiversityChart />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <VegetationHeightChart />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-panel p-6"
        >
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-vegetation-400" />
            气候与植被关系分析
          </h2>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white/80">温度与植被的关系</h3>
              <div className="space-y-3 text-sm text-white/70">
                <p>• <strong className="text-white">赤道雨林带</strong>：全年高温（25-28°C），植物生长季无间断，形成地球上最茂密的森林</p>
                <p>• <strong className="text-white">温带落叶林</strong>：四季温差大（-5~25°C），树木通过落叶适应冬季寒冷</p>
                <p>• <strong className="text-white">极地冰原</strong>：全年严寒（-60~-10°C），只有最耐寒的微生物能生存</p>
                <p>• <strong className="text-white">亚寒带针叶林</strong>：冬季漫长（-30°C以下），针叶树的针状叶片减少水分蒸发</p>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white/80">降水与植被的关系</h3>
              <div className="space-y-3 text-sm text-white/70">
                <p>• <strong className="text-white">热带雨林</strong>：年降水2000mm以上，充足的水分支撑多层林冠结构</p>
                <p>• <strong className="text-white">热带草原</strong>：降水500-1500mm且集中，形成疏树草原景观</p>
                <p>• <strong className="text-white">热带荒漠</strong>：降水不足250mm，多肉植物演化出储水组织</p>
                <p>• <strong className="text-white">地中海气候</strong>：夏干冬雨，硬叶林通过厚角质层减少夏季失水</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass-panel p-6 mt-6"
        >
          <h2 className="text-xl font-bold text-white mb-4">各气候带关键数据汇总</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 px-2 text-white/60 font-medium">气候带</th>
                  <th className="text-center py-3 px-2 text-white/60 font-medium">温度范围</th>
                  <th className="text-center py-3 px-2 text-white/60 font-medium">年降水量</th>
                  <th className="text-center py-3 px-2 text-white/60 font-medium">生物多样性</th>
                  <th className="text-center py-3 px-2 text-white/60 font-medium">林冠密度</th>
                  <th className="text-center py-3 px-2 text-white/60 font-medium">保护状态</th>
                </tr>
              </thead>
              <tbody>
                {climateZones.map((zone, i) => (
                  <tr key={zone.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: zone.color }}
                        />
                        <span className="text-white">{zone.icon} {zone.name}</span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-2 text-white/80">
                      {zone.avgTemperature.min} ~ {zone.avgTemperature.max}°C
                    </td>
                    <td className="text-center py-3 px-2 text-white/80">
                      {zone.avgPrecipitation.min} ~ {zone.avgPrecipitation.max}mm
                    </td>
                    <td className="text-center py-3 px-2">
                      <div className="w-20 mx-auto">
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full rounded-full"
                            style={{ width: `${zone.vegetation.biodiversityIndex}%`, backgroundColor: zone.color }}
                          />
                        </div>
                        <span className="text-xs text-white/60">{zone.vegetation.biodiversityIndex}</span>
                      </div>
                    </td>
                    <td className="text-center py-3 px-2 text-white/80">
                      {(zone.vegetation.canopyDensity * 100).toFixed(0)}%
                    </td>
                    <td className="text-center py-3 px-2">
                      <span 
                        className="px-2 py-1 rounded text-xs"
                        style={{ 
                          backgroundColor: zone.analysis.conservationStatus.includes('濒危') || zone.analysis.conservationStatus.includes('临界') 
                            ? '#ef444430' 
                            : zone.analysis.conservationStatus.includes('威胁')
                              ? '#f9731630'
                              : '#22c55e30',
                          color: zone.analysis.conservationStatus.includes('濒危') || zone.analysis.conservationStatus.includes('临界') 
                            ? '#ef4444' 
                            : zone.analysis.conservationStatus.includes('威胁')
                              ? '#f97316'
                              : '#22c55e'
                        }}
                      >
                        {zone.analysis.conservationStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Analysis;
