
import { motion } from 'framer-motion';
import { TrophicLevel } from '../../types';

interface PyramidLevelProps {
  level: TrophicLevel;
  index: number;
  totalLevels: number;
  isActive: boolean;
  onHover: (level: TrophicLevel | null) => void;
}

export const PyramidLevel = ({ level, index, totalLevels, isActive, onHover }: PyramidLevelProps) => {
  const widthPercent = 100 - (index * (80 / totalLevels));
  const energyDisplay = Math.round(level.energy * (level.energyPercent / 100));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ 
        opacity: 1, 
        y: 0,
        scale: isActive ? 1.02 : 1,
      }}
      transition={{ 
        duration: 0.5, 
        delay: index * 0.1,
        type: 'spring',
        stiffness: 300,
      }}
      className="relative flex flex-col items-center cursor-pointer group"
      style={{ width: `${widthPercent}%` }}
      onMouseEnter={() => onHover(level)}
      onMouseLeave={() => onHover(null)}
    >
      <div
        className={`relative w-full py-3 px-4 rounded-lg overflow-hidden transition-all duration-300 ${
          isActive ? 'shadow-lg shadow-white/20' : ''
        }`}
        style={{
          background: `linear-gradient(135deg, ${level.color}dd, ${level.color}88)`,
          clipPath: index === 0 
            ? 'polygon(50% 0%, 100% 100%, 0% 100%)' 
            : index === totalLevels - 1
            ? 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
            : 'polygon(10% 0%, 90% 0%, 100% 100%, 0% 100%)',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        
        <div className="relative z-10 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {level.organisms.slice(0, 3).map((org, i) => (
                <motion.span
                  key={i}
                  className="text-2xl"
                  animate={{
                    y: [0, -5, 0],
                  }}
                  transition={{
                    duration: 2,
                    delay: i * 0.3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  {org.emoji}
                </motion.span>
              ))}
            </div>
            <div>
              <h3 className="text-white font-bold text-sm md:text-base">{level.chineseName}</h3>
              <p className="text-white/70 text-xs">{level.name}</p>
            </div>
          </div>
          
          <div className="text-right">
            <motion.div
              className="text-white font-bold text-lg md:text-xl"
              animate={{ 
                scale: isActive ? [1, 1.1, 1] : 1,
              }}
              transition={{ duration: 0.5 }}
            >
              {energyDisplay.toLocaleString()} kcal
            </motion.div>
            <div className="text-white/70 text-xs">
              {level.energyPercent}% 能量
            </div>
          </div>
        </div>

        {isActive && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-2 pt-2 border-t border-white/20"
          >
            <div className="flex flex-wrap gap-2 justify-center">
              {level.organisms.map((org, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/20 rounded-full px-3 py-1 flex items-center gap-1"
                >
                  <span>{org.emoji}</span>
                  <span className="text-white text-xs">{org.name}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
