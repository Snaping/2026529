import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, X } from 'lucide-react';
import { climateZones } from '../../data/climateZones';

const VegetationLegend = () => {
  const [isOpen, setIsOpen] = useState(false);

  const getVegetationIcon = (zoneId: string) => {
    switch (zoneId) {
      case 'equatorial': return '🌳';
      case 'tropical-savanna': return '🌿';
      case 'desert': return '🌵';
      case 'mediterranean': return '🍋';
      case 'temperate-forest': return '🍂';
      case 'taiga': return '🌲';
      case 'tundra': return '❄️';
      case 'polar-ice': return '🧊';
      default: return '🌱';
    }
  };

  const getVegetationPattern = (zoneId: string) => {
    switch (zoneId) {
      case 'equatorial': return '茂密的圆形树冠，多层林冠结构';
      case 'tropical-savanna': return '散布的树木和草丛';
      case 'desert': return '仙人掌和耐旱多肉植物';
      case 'mediterranean': return '椭圆形硬叶灌木';
      case 'temperate-forest': return '三角形落叶乔木';
      case 'taiga': return '尖塔形针叶树';
      case 'tundra': return '低矮苔藓和地衣';
      case 'polar-ice': return '冰雪覆盖';
      default: return '';
    }
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="glass-button p-3 flex items-center gap-2 text-sm text-white/80 hover:text-white"
      >
        <Info className="w-4 h-4" />
        <span className="hidden sm:inline">植被图例</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-full left-0 mb-3 w-80"
          >
            <div className="glass-panel p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white">植被类型图例</h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded hover:bg-white/10"
                >
                  <X className="w-4 h-4 text-white/60" />
                </button>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {climateZones.map((zone) => (
                  <div
                    key={zone.id}
                    className="flex items-start gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                  >
                    <div
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-xl"
                      style={{ backgroundColor: zone.color + '30' }}
                    >
                      {getVegetationIcon(zone.id)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{zone.name}</span>
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: zone.color }}
                        />
                      </div>
                      <p className="text-xs text-white/60 mt-0.5">
                        {getVegetationPattern(zone.id)}
                      </p>
                      <p className="text-xs text-white/50 mt-1">
                        主要植被: {zone.vegetation.mainTypes.join('、')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default VegetationLegend;
