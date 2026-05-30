import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, ExternalLink, X, ChevronLeft, ChevronRight, Target } from 'lucide-react';
import { useSectionAnimation } from '@/hooks/useScrollAnimation';
import { applicationCases } from '@/data/applications';
import type { ApplicationCase, DemoAnimationType } from '@/types';
import AirfoilAnimation from '@/components/applications/AirfoilAnimation';
import TyphoonAnimation from '@/components/applications/TyphoonAnimation';
import OceanWaveAnimation from '@/components/applications/OceanWaveAnimation';
import CarAeroAnimation from '@/components/applications/CarAeroAnimation';
import TurbineAnimation from '@/components/applications/TurbineAnimation';
import BloodFlowAnimation from '@/components/applications/BloodFlowAnimation';

const animationComponents: Record<DemoAnimationType, React.FC<{ width?: number; height?: number }>> = {
  'airfoil': AirfoilAnimation,
  'typhoon': TyphoonAnimation,
  'ocean-wave': OceanWaveAnimation,
  'car-aero': CarAeroAnimation,
  'turbine': TurbineAnimation,
  'blood-flow': BloodFlowAnimation,
};

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  'aerospace': { bg: 'bg-fluid-cyan/20', text: 'text-fluid-cyan', border: 'border-fluid-cyan/50' },
  'meteorology': { bg: 'bg-math-purple/20', text: 'text-math-purple', border: 'border-math-purple/50' },
  'ocean': { bg: 'bg-matrix-green/20', text: 'text-matrix-green', border: 'border-matrix-green/50' },
  'automotive': { bg: 'bg-energy-orange/20', text: 'text-energy-orange', border: 'border-energy-orange/50' },
  'energy': { bg: 'bg-matrix-green/20', text: 'text-matrix-green', border: 'border-matrix-green/50' },
  'biomedical': { bg: 'bg-energy-orange/20', text: 'text-energy-orange', border: 'border-energy-orange/50' },
};

const categoryLabels: Record<string, string> = {
  'aerospace': '航空航天',
  'meteorology': '气象预报',
  'ocean': '海洋工程',
  'automotive': '汽车设计',
  'energy': '能源领域',
  'biomedical': '生物医学',
};

export default function ApplicationsSection() {
  const { ref, controls, containerVariants, itemVariants } = useSectionAnimation();
  const [selectedCase, setSelectedCase] = useState<ApplicationCase | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const filteredCases = filter === 'all'
    ? applicationCases
    : applicationCases.filter(c => c.category === filter);

  const currentIndex = selectedCase ? applicationCases.findIndex(c => c.id === selectedCase.id) : -1;

  const navigateCase = (direction: 'prev' | 'next') => {
    if (!selectedCase) return;
    const newIndex = direction === 'next'
      ? (currentIndex + 1) % applicationCases.length
      : (currentIndex - 1 + applicationCases.length) % applicationCases.length;
    setSelectedCase(applicationCases[newIndex]);
  };

  const AnimationComponent = selectedCase
    ? animationComponents[selectedCase.demoAnimation]
    : null;

  return (
    <section
      id="applications"
      ref={ref}
      className="relative py-24 overflow-hidden"
    >
      <div className="absolute inset-0 bg-grid opacity-50 pointer-events-none" />
      
      <div className="container mx-auto px-4 relative">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center mb-12"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 glass-card px-4 py-2 mb-6">
            <Briefcase className="w-4 h-4 text-matrix-green" />
            <span className="text-matrix-green text-sm font-medium">现实应用案例</span>
          </motion.div>
          
          <motion.h2 variants={itemVariants} className="section-title">
            从理论到实践
          </motion.h2>
          
          <motion.p variants={itemVariants} className="section-subtitle mx-auto">
            流体力学的数学理论正在深刻改变我们的世界，从天空到海洋，从能源到健康。
          </motion.p>
        </motion.div>
        
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap justify-center gap-3 mb-10"
        >
          {['all', 'aerospace', 'meteorology', 'ocean', 'automotive', 'energy', 'biomedical'].map((cat) => (
            <motion.button
              key={cat}
              variants={itemVariants}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                filter === cat
                  ? 'bg-fluid-cyan text-deep-blue font-semibold'
                  : 'glass-card text-light-slate hover:text-flow-white'
              }`}
            >
              {cat === 'all' ? '全部' : categoryLabels[cat]}
            </motion.button>
          ))}
        </motion.div>
        
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredCases.map((appCase, index) => {
            const colors = categoryColors[appCase.category];
            return (
              <motion.div
                key={appCase.id}
                variants={itemVariants}
                whileHover={{ y: -8, scale: 1.02 }}
                onClick={() => setSelectedCase(appCase)}
                className="glass-card overflow-hidden cursor-pointer group"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={appCase.thumbnail}
                    alt={appCase.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-deep-blue via-deep-blue/30 to-transparent" />
                  
                  <div className={`absolute top-4 left-4 ${colors.bg} ${colors.text} px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm`}>
                    {categoryLabels[appCase.category]}
                  </div>
                  
                  <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-10 h-10 rounded-full bg-fluid-cyan text-deep-blue flex items-center justify-center">
                      <ExternalLink className="w-5 h-5" />
                    </div>
                  </div>
                  
                  <div className="absolute bottom-4 left-4 flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-fluid-cyan animate-pulse" />
                    <span className="text-xs text-flow-white/80">点击查看动画演示</span>
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="font-serif-sc text-xl font-bold text-flow-white mb-2 group-hover:text-fluid-cyan transition-colors">
                    {appCase.title}
                  </h3>
                  <p className="text-light-slate text-sm mb-4 line-clamp-2">
                    {appCase.description}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Target className="w-4 h-4 text-matrix-green" />
                      <span className="text-matrix-green text-sm font-semibold">{appCase.impact.value}</span>
                      <span className="text-slate text-xs">{appCase.impact.metric}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex flex-wrap gap-2">
                    {appCase.theoryUsed.slice(0, 2).map((theory, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 text-xs rounded bg-midnight/50 text-slate border border-white/10"
                      >
                        {theory}
                      </span>
                    ))}
                    {appCase.theoryUsed.length > 2 && (
                      <span className="px-2 py-1 text-xs rounded bg-midnight/50 text-slate border border-white/10">
                        +{appCase.theoryUsed.length - 2}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
      
      <AnimatePresence>
        {selectedCase && AnimationComponent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-blue/95 backdrop-blur-md"
            onClick={() => setSelectedCase(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto glass-card"
            >
              <button
                onClick={() => setSelectedCase(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-midnight/80 flex items-center justify-center hover:bg-midnight transition-colors"
              >
                <X className="w-5 h-5 text-flow-white" />
              </button>
              
              <button
                onClick={() => navigateCase('prev')}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-midnight/80 flex items-center justify-center hover:bg-midnight transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-flow-white" />
              </button>
              
              <button
                onClick={() => navigateCase('next')}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-midnight/80 flex items-center justify-center hover:bg-midnight transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-flow-white" />
              </button>
              
              <div className="p-8">
                <div className="mb-6">
                  <span className={`inline-block ${categoryColors[selectedCase.category].bg} ${categoryColors[selectedCase.category].text} px-3 py-1 rounded-full text-xs font-medium mb-3`}>
                    {categoryLabels[selectedCase.category]}
                  </span>
                  <h2 className="font-serif-sc text-3xl md:text-4xl font-bold text-flow-white mb-4">
                    {selectedCase.title}
                  </h2>
                </div>
                
                <div className="mb-8 rounded-2xl overflow-hidden">
                  <AnimationComponent width={900} height={400} />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    <h3 className="font-semibold text-fluid-cyan mb-3">项目概述</h3>
                    <p className="text-light-slate leading-relaxed mb-6">
                      {selectedCase.description}
                    </p>
                    
                    <h3 className="font-semibold text-fluid-cyan mb-3">技术详情</h3>
                    <p className="text-light-slate leading-relaxed">
                      {selectedCase.details}
                    </p>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="glass-card p-5">
                      <h4 className="text-sm text-slate mb-2">应用的理论</h4>
                      <div className="space-y-2">
                        {selectedCase.theoryUsed.map((theory, i) => (
                          <div key={i} className="flex items-center space-x-2 text-sm text-flow-white">
                            <span className="w-1.5 h-1.5 rounded-full bg-fluid-cyan" />
                            <span>{theory}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="glass-card p-5 text-center">
                      <h4 className="text-sm text-slate mb-2">实际影响</h4>
                      <div className="text-4xl font-bold gradient-text mb-1">
                        {selectedCase.impact.value}
                      </div>
                      <div className="text-sm text-light-slate">
                        {selectedCase.impact.metric}
                      </div>
                    </div>
                    
                    <div className="text-center text-slate text-sm">
                      {currentIndex + 1} / {applicationCases.length}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
