import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Lightbulb, ChevronRight, Play, Pause } from 'lucide-react';
import { useSectionAnimation } from '@/hooks/useScrollAnimation';
import { theoryBreakthroughs } from '@/data/theories';
import type { TheoryBreakthrough, AnimationType } from '@/types';
import FluidSimulation from '@/components/fluid/FluidSimulation';
import VortexAnimation from '@/components/fluid/VortexAnimation';
import TurbulenceAnimation from '@/components/fluid/TurbulenceAnimation';
import WaveAnimation from '@/components/fluid/WaveAnimation';
import BoundaryLayerAnimation from '@/components/fluid/BoundaryLayerAnimation';
import ChaosAnimation from '@/components/fluid/ChaosAnimation';
import MathFormula from '@/components/common/MathFormula';

const animationComponents: Record<AnimationType, React.FC<{ width?: number; height?: number }>> = {
  'fluid-flow': FluidSimulation,
  'vortex': VortexAnimation,
  'turbulence': TurbulenceAnimation,
  'wave': WaveAnimation,
  'boundary-layer': BoundaryLayerAnimation,
  'chaos': ChaosAnimation,
};

export default function FluidDynamicsSection() {
  const { ref, controls, containerVariants, itemVariants } = useSectionAnimation();
  const [selectedTheory, setSelectedTheory] = useState<TheoryBreakthrough>(theoryBreakthroughs[0]);
  const [isAnimating, setIsAnimating] = useState(true);

  const AnimationComponent = animationComponents[selectedTheory.animationType] || FluidSimulation;

  return (
    <section
      id="fluids"
      ref={ref}
      className="relative py-24 overflow-hidden"
    >
      <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-mask-top pointer-events-none" />
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-mask-bottom pointer-events-none" />
      
      <div className="container mx-auto px-4 relative">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center mb-16"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 glass-card px-4 py-2 mb-6">
            <span className="w-2 h-2 rounded-full bg-fluid-cyan animate-pulse" />
            <span className="text-fluid-cyan text-sm font-medium">流体力学领域</span>
          </motion.div>
          
          <motion.h2 variants={itemVariants} className="section-title">
            流体力学的数学突破
          </motion.h2>
          
          <motion.p variants={itemVariants} className="section-subtitle mx-auto">
            从千禧年难题到工程应用，韦东奕教授的研究为理解流体运动的本质提供了深刻的数学洞察。
          </motion.p>
        </motion.div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {theoryBreakthroughs.map((theory, index) => (
              <motion.button
                key={theory.id}
                variants={itemVariants}
                onClick={() => setSelectedTheory(theory)}
                className={`w-full text-left p-6 rounded-2xl transition-all duration-300 ${
                  selectedTheory.id === theory.id
                    ? 'glass-card glow-cyan border-fluid-cyan/50'
                    : 'bg-midnight/30 border border-white/5 hover:bg-midnight/50 hover:border-white/10'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="font-mono text-xs text-math-purple bg-math-purple/10 px-2 py-1 rounded">
                        {theory.year}
                      </span>
                      <span className="text-xs text-light-slate flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>发表</span>
                      </span>
                    </div>
                    <h3 className={`font-serif-sc text-xl font-bold mb-2 ${
                      selectedTheory.id === theory.id ? 'text-fluid-cyan' : 'text-flow-white'
                    }`}>
                      {theory.title}
                    </h3>
                    <p className="text-sm text-light-slate line-clamp-2">
                      {theory.description}
                    </p>
                  </div>
                  <ChevronRight className={`w-5 h-5 transition-transform ${
                    selectedTheory.id === theory.id ? 'text-fluid-cyan rotate-90' : 'text-slate'
                  }`} />
                </div>
              </motion.button>
            ))}
          </motion.div>
          
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="sticky top-24"
          >
            <motion.div
              key={selectedTheory.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="glass-card p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono text-slate">
                  理论 #{theoryBreakthroughs.indexOf(selectedTheory) + 1}
                </span>
                <button
                  onClick={() => setIsAnimating(!isAnimating)}
                  className="p-2 rounded-lg bg-midnight/50 hover:bg-midnight transition-colors"
                >
                  {isAnimating ? (
                    <Pause className="w-4 h-4 text-fluid-cyan" />
                  ) : (
                    <Play className="w-4 h-4 text-fluid-cyan" />
                  )}
                </button>
              </div>
              
              <div className="mb-6">
                {isAnimating && <AnimationComponent width={700} height={350} />}
              </div>
              
              <h3 className="font-serif-sc text-2xl font-bold text-flow-white mb-4">
                {selectedTheory.title}
              </h3>
              
              <div className="glass-card p-4 mb-6 overflow-x-auto">
                <MathFormula formula={selectedTheory.mathematicalFormulation} />
              </div>
              
              <p className="text-light-slate mb-6 leading-relaxed">
                {selectedTheory.description}
              </p>
              
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-fluid-cyan mb-3 flex items-center space-x-2">
                  <Lightbulb className="w-4 h-4" />
                  <span>核心洞察</span>
                </h4>
                <ul className="space-y-2">
                  {selectedTheory.keyInsights.map((insight, i) => (
                    <li key={i} className="flex items-start space-x-2 text-sm text-light-slate">
                      <span className="text-fluid-cyan mt-1">•</span>
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="p-4 bg-matrix-green/10 border border-matrix-green/30 rounded-xl">
                <h4 className="text-sm font-semibold text-matrix-green mb-2">科学意义</h4>
                <p className="text-sm text-light-slate">{selectedTheory.significance}</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
