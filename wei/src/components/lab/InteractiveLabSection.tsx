import { useState } from 'react';
import { motion } from 'framer-motion';
import { FlaskConical, RotateCcw, Waves, Wind, Tornado, Sparkles } from 'lucide-react';
import { useSectionAnimation } from '@/hooks/useScrollAnimation';
import { interactivePresets } from '@/data/theories';
import type { InteractivePreset, FluidParams } from '@/types';
import FluidSimulation from '@/components/fluid/FluidSimulation';

const presetIcons: Record<string, React.FC<{ className?: string }>> = {
  'waves': Waves,
  'wind': Wind,
  'tornado': Tornado,
  'sparkles': Sparkles,
};

export default function InteractiveLabSection() {
  const { ref, controls, containerVariants, itemVariants } = useSectionAnimation();
  const [activePreset, setActivePreset] = useState<InteractivePreset>(interactivePresets[0]);
  const [key, setKey] = useState(0);

  const handlePresetChange = (preset: InteractivePreset) => {
    setActivePreset(preset);
    setKey(prev => prev + 1);
  };

  const handleReset = () => {
    setKey(prev => prev + 1);
  };

  const reynoldsInfo = [
    { range: '0 - 1,000', name: '层流', description: '平滑、有序的流动，流体层之间没有混合', color: 'text-fluid-cyan' },
    { range: '1,000 - 10,000', name: '转捩区', description: '层流开始失稳，出现周期性波动', color: 'text-matrix-green' },
    { range: '10,000+', name: '湍流', description: '混沌、无序的流动，能量在多尺度间传递', color: 'text-energy-orange' },
  ];

  return (
    <section
      id="lab"
      ref={ref}
      className="relative py-24 overflow-hidden bg-midnight/30"
    >
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
      
      <div className="container mx-auto px-4 relative">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center mb-12"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 glass-card px-4 py-2 mb-6">
            <FlaskConical className="w-4 h-4 text-math-purple" />
            <span className="text-math-purple text-sm font-medium">交互实验台</span>
          </motion.div>
          
          <motion.h2 variants={itemVariants} className="section-title">
            动手探索流体世界
          </motion.h2>
          
          <motion.p variants={itemVariants} className="section-subtitle mx-auto">
            调整参数，观察流体行为的变化，直观感受雷诺数、粘度等物理量对流动形态的影响。
          </motion.p>
        </motion.div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-2"
          >
            <motion.div variants={itemVariants} className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif-sc text-xl font-bold text-flow-white">
                  流体模拟实验
                </h3>
                <button
                  onClick={handleReset}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-midnight/50 hover:bg-midnight transition-colors text-sm text-light-slate hover:text-flow-white"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>重置</span>
                </button>
              </div>
              
              <FluidSimulation
                key={key}
                width={900}
                height={450}
                interactive={true}
                initialParams={activePreset.params}
                showControls={true}
              />
            </motion.div>
          </motion.div>
          
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <motion.div variants={itemVariants} className="glass-card p-6">
              <h4 className="font-semibold text-flow-white mb-4">快速预设</h4>
              <div className="space-y-3">
                {interactivePresets.map((preset) => {
                  const Icon = presetIcons[preset.icon] || Waves;
                  const isActive = activePreset.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handlePresetChange(preset)}
                      className={`w-full p-4 rounded-xl text-left transition-all duration-300 ${
                        isActive
                          ? 'bg-fluid-cyan/20 border border-fluid-cyan/50 glow-cyan'
                          : 'bg-midnight/50 border border-white/5 hover:bg-midnight hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          isActive ? 'bg-fluid-cyan text-deep-blue' : 'bg-midnight text-fluid-cyan'
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className={`font-medium ${isActive ? 'text-fluid-cyan' : 'text-flow-white'}`}>
                            {preset.name}
                          </div>
                          <div className="text-xs text-slate">{preset.description}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
            
            <motion.div variants={itemVariants} className="glass-card p-6">
              <h4 className="font-semibold text-flow-white mb-4">雷诺数判据</h4>
              <div className="space-y-4">
                {reynoldsInfo.map((info, i) => (
                  <div key={i} className="flex items-start space-x-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 ${info.color.replace('text-', 'bg-')}`} />
                    <div>
                      <div className={`font-mono text-sm ${info.color}`}>
                        Re = {info.range}
                      </div>
                      <div className="text-flow-white font-medium text-sm">
                        {info.name}
                      </div>
                      <div className="text-xs text-slate">
                        {info.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            
            <motion.div variants={itemVariants} className="glass-card p-6">
              <h4 className="font-semibold text-flow-white mb-3">物理参数说明</h4>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-fluid-cyan font-mono">粘度 μ</span>
                  <span className="text-slate"> — 流体抵抗变形的能力</span>
                </div>
                <div>
                  <span className="text-matrix-green font-mono">流速 U</span>
                  <span className="text-slate"> — 流体运动的特征速度</span>
                </div>
                <div>
                  <span className="text-math-purple font-mono">密度 ρ</span>
                  <span className="text-slate"> — 单位体积的质量</span>
                </div>
                <div>
                  <span className="text-energy-orange font-mono">雷诺数 Re</span>
                  <span className="text-slate"> — 惯性力/粘性力</span>
                </div>
              </div>
              <div className="mt-4 p-3 bg-deep-blue/50 rounded-lg">
                <div className="text-xs text-slate text-center">
                  Re = ρUL / μ
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
