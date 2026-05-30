
import { useState } from 'react';
import { motion } from 'framer-motion';
import { PyramidLevel } from './PyramidLevel';
import { EnergyParticle } from './EnergyParticle';
import { trophicLevels, decomposers } from '../../data/ecosystem';
import { TrophicLevel, EnergyParticle as EnergyParticleType } from '../../types';

interface FoodPyramidProps {
  particles: EnergyParticleType[];
  currentEnergy: number;
  isPlaying: boolean;
}

export const FoodPyramid = ({ particles, currentEnergy, isPlaying }: FoodPyramidProps) => {
  const [hoveredLevel, setHoveredLevel] = useState<TrophicLevel | null>(null);

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map(particle => (
          <EnergyParticle key={particle.id} particle={particle} />
        ))}
      </div>

      <motion.div
        className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-center"
        animate={{
          opacity: isPlaying ? [0.5, 1, 0.5] : 1,
          scale: isPlaying ? [1, 1.1, 1] : 1,
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <div className="text-5xl mb-1">☀️</div>
        <div className="text-yellow-400 text-sm font-bold">太阳能</div>
      </motion.div>

      <div className="flex flex-col-reverse items-center gap-1 pt-16">
        {trophicLevels.map((level, index) => (
          <PyramidLevel
            key={level.id}
            level={level}
            index={index}
            totalLevels={trophicLevels.length}
            isActive={hoveredLevel?.id === level.id}
            onHover={setHoveredLevel}
          />
        ))}
      </div>

      <motion.div
        className="mt-6 p-4 rounded-xl bg-gradient-to-r from-amber-900/50 to-stone-800/50 border border-amber-500/30"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🍄</span>
            <h3 className="text-amber-400 font-bold">{decomposers.chineseName}</h3>
          </div>
          <div className="flex gap-2">
            {decomposers.organisms.map((org, i) => (
              <motion.span
                key={i}
                className="text-xl"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1.5, delay: i * 0.2, repeat: Infinity }}
                title={org.name}
              >
                {org.emoji}
              </motion.span>
            ))}
          </div>
        </div>
        <p className="text-amber-200/70 text-sm">{decomposers.description}</p>
      </motion.div>

      <div className="mt-6 p-4 rounded-xl bg-black/30 backdrop-blur-sm border border-white/10">
        <div className="flex items-center justify-between">
          <span className="text-white/70">当前系统能量</span>
          <motion.span
            className="text-yellow-400 font-bold text-xl font-mono"
            key={currentEnergy}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
          >
            {Math.round(currentEnergy).toLocaleString()} kcal
          </motion.span>
        </div>
        <div className="mt-2 h-2 bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full"
            style={{ width: `${(currentEnergy / 10000) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <p className="mt-2 text-white/50 text-xs text-center">
          能量传递法则：每级仅约10%的能量能够传递到上一营养级
        </p>
      </div>
    </div>
  );
};
