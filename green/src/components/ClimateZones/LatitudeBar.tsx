import { motion } from 'framer-motion';
import { climateZones } from '../../data/climateZones';
import { useClimateStore } from '../../store/useClimateStore';

const LatitudeBar = () => {
  const { selectedZone, setSelectedZone, isAnimating, animationProgress } = useClimateStore();

  return (
    <div className="absolute left-4 top-1/2 -translate-y-1/2">
      <div className="glass-panel p-3 w-20">
        <div className="text-center mb-3">
          <span className="text-xs text-white/60">纬度带</span>
        </div>
        
        <div className="relative h-80 flex flex-col justify-between">
          {climateZones.map((zone, index) => {
            const isSelected = selectedZone?.id === zone.id;
            const height = ((zone.latitudeRange.max - zone.latitudeRange.min) / 90) * 100;
            
            return (
              <motion.div
                key={zone.id}
                className="relative cursor-pointer group"
                style={{ height: `${height}%` }}
                onClick={() => !isAnimating && setSelectedZone(isSelected ? null : zone)}
                whileHover={{ scale: 1.05 }}
              >
                <motion.div
                  className="absolute inset-0 rounded-lg transition-all duration-300"
                  style={{ 
                    backgroundColor: zone.color,
                    opacity: isSelected ? 1 : 0.5,
                    boxShadow: isSelected ? `0 0 20px ${zone.color}80` : 'none'
                  }}
                  animate={{
                    opacity: isSelected ? 1 : 0.5,
                  }}
                />
                
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg transform -rotate-90 whitespace-nowrap text-white/90 font-medium drop-shadow-lg">
                    {zone.icon}
                  </span>
                </div>

                <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-50 pointer-events-none">
                  <div className="bg-earth-900/95 backdrop-blur-md px-3 py-2 rounded-lg border border-white/20 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{zone.name}</div>
                    <div className="text-xs text-white/60">{zone.latitudeRange.min}° - {zone.latitudeRange.max}°</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-3 flex justify-between text-xs text-white/50">
          <span>90°N</span>
          <span>0°</span>
          <span>90°S</span>
        </div>
      </div>
    </div>
  );
};

export default LatitudeBar;
