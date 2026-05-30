import { motion } from 'framer-motion';
import { X, Thermometer, Droplets, Sun, Wind, Leaf, TreeDeciduous, Globe, AlertTriangle, Heart, Users } from 'lucide-react';
import { ClimateZone } from '../../types/climate';
import { useClimateStore } from '../../store/useClimateStore';

interface ClimateZoneCardProps {
  zone: ClimateZone;
}

const ClimateZoneCard = ({ zone }: ClimateZoneCardProps) => {
  const { setSelectedZone } = useClimateStore();

  return (
    <motion.div
      initial={{ opacity: 0, x: 400 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 400 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="absolute top-4 right-4 w-96 max-h-[calc(100vh-2rem)] overflow-y-auto"
    >
      <div className="glass-panel p-6" style={{ borderColor: zone.color + '40' }}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div 
              className="text-4xl w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: zone.color + '30', borderColor: zone.color + '60' }}
            >
              <span className="text-2xl">{zone.icon}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{zone.name}</h2>
              <p className="text-sm text-white/60">{zone.nameEn}</p>
            </div>
          </div>
          <button
            onClick={() => setSelectedZone(null)}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5 text-white/70" />
          </button>
        </div>

        <div 
          className="mb-4"
          style={{ borderTopColor: zone.color + '40' }}
        >
          <p className="text-sm text-white/80 leading-relaxed">
            {zone.description}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 text-white/60 mb-1">
              <Thermometer className="w-4 h-4" />
              <span className="text-xs">温度范围</span>
            </div>
            <div className="text-lg font-semibold text-white">
              {zone.avgTemperature.min}°C ~ {zone.avgTemperature.max}°C
            </div>
          </div>
          <div className="bg-white/5 rounded-xl p-3">
            <div className="flex items-center gap-2 text-white/60 mb-1">
              <Droplets className="w-4 h-4" />
              <span className="text-xs">年降水量</span>
            </div>
            <div className="text-lg font-semibold text-white">
              {zone.avgPrecipitation.min} ~ {zone.avgPrecipitation.max}mm
            </div>
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-3 mb-4">
          <div className="flex items-center gap-2 text-white/60 mb-2">
            <Globe className="w-4 h-4" />
            <span className="text-xs">纬度范围</span>
          </div>
          <div className="text-lg font-semibold text-white">
            {zone.latitudeRange.min}° ~ {zone.latitudeRange.max}°
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <h3 className="text-sm font-semibold text-white/80 flex items-center gap-2">
            <Leaf className="w-4 h-4" style={{ color: zone.color }} />
            气候特征
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-2 text-white/70">
              <Sun className="w-4 h-4 text-yellow-400" />
              <span>{zone.climate.sunlight}</span>
            </div>
            <div className="flex items-center gap-2 text-white/70">
              <Droplets className="w-4 h-4 text-blue-400" />
              <span>{zone.climate.humidity}</span>
            </div>
          </div>
          <div className="col-span-2 flex items-center gap-2 text-white/70">
            <Wind className="w-4 h-4 text-gray-400" />
            <span>{zone.climate.windPattern}</span>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {zone.climate.seasons.map((season, i) => (
              <span
                key={i}
                className="px-2 py-1 text-xs rounded-md"
                style={{ backgroundColor: zone.color + '30', color: zone.color }}
              >
                {season}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <h3 className="text-sm font-semibold text-white/80 flex items-center gap-2">
            <TreeDeciduous className="w-4 h-4" style={{ color: zone.color }} />
            植被特征
          </h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-white/60">主要类型：</span>
              <span className="text-white/80 ml-1">{zone.vegetation.mainTypes.join('、')}</span>
            </div>
            <div>
              <span className="text-white/60">代表植物：</span>
              <span className="text-white/80 ml-1">{zone.vegetation.characteristicPlants.join('、')}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div className="bg-white/5 rounded-lg p-2 text-center">
                <div className="text-xs text-white/60">林冠密度</div>
                <div className="font-semibold">{zone.vegetation.canopyDensity * 100}%</div>
              </div>
              <div className="bg-white/5 rounded-lg p-2 text-center">
                <div className="text-xs text-white/60">平均高度</div>
                <div className="font-semibold">{zone.vegetation.averageHeight}m</div>
              </div>
              <div className="bg-white/5 rounded-lg p-2 text-center">
                <div className="text-xs text-white/60">生物多样性</div>
                <div className="font-semibold">{zone.vegetation.biodiversityIndex}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white/80">代表区域</h3>
          <div className="flex flex-wrap gap-2">
            {zone.representativeAreas.map((area, i) => (
              <span
                key={i}
                className="px-3 py-1.5 text-sm rounded-lg bg-white/10 text-white/80">
                {area}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-white/10 space-y-3">
          <h3 className="text-sm font-semibold text-white/80">生态分析</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-start gap-2">
              <Heart className="w-4 h-4 text-green-400 mt-0.5" />
              <div>
                <span className="text-white/60">生态价值：</span>
                <span className="text-white/80">{zone.analysis.ecologicalValue}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Users className="w-4 h-4 text-orange-400 mt-0.5" />
              <div>
                <span className="text-white/60">人类影响：</span>
                <span className="text-white/80">{zone.analysis.humanImpact}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="text-white/60">保护状态：</span>
              <span 
                className="px-2 py-0.5 rounded text-xs font-medium"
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
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ClimateZoneCard;
