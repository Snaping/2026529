
import { motion } from 'framer-motion';
import { EnergyParticle as EnergyParticleType } from '../../types';

interface EnergyParticleProps {
  particle: EnergyParticleType;
}

export const EnergyParticle = ({ particle }: EnergyParticleProps) => {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        left: `${particle.x}%`,
        top: `${particle.y}%`,
        width: `${particle.size}px`,
        height: `${particle.size}px`,
        opacity: particle.opacity,
        background: 'radial-gradient(circle, #FFD700 0%, #FFA500 50%, transparent 100%)',
        boxShadow: `0 0 ${particle.size * 2}px #FFD700, 0 0 ${particle.size}px #FFA500`,
        transform: 'translate(-50%, -50%)',
        zIndex: 50,
      }}
      animate={{
        scale: [1, 1.2, 1],
      }}
      transition={{
        duration: 0.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
};
