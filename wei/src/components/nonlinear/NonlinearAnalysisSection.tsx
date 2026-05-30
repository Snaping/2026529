import { motion } from 'framer-motion';
import { Infinity, Brain, TrendingUp, Sparkles } from 'lucide-react';
import { useSectionAnimation } from '@/hooks/useScrollAnimation';
import ChaosAnimation from '@/components/fluid/ChaosAnimation';
import WaveAnimation from '@/components/fluid/WaveAnimation';
import MathFormula from '@/components/common/MathFormula';

const nonlinearTopics = [
  {
    id: 'singularity',
    title: '有限时间奇异性',
    icon: Infinity,
    description: '非线性偏微分方程解在有限时间内爆破的完整分类，建立了临界指数的精确判据。',
    formula: 'u_t = \\Delta u + |u|^{p-1}u, \\quad p = 2^* = \\frac{2N}{N-2}',
    color: 'math-purple',
    animation: 'chaos'
  },
  {
    id: 'dispersion',
    title: '色散与衰减估计',
    icon: TrendingUp,
    description: '可变背景下波动方程的最优色散估计，为引力波探测提供重要的数学工具。',
    formula: '|\\!|e^{it\\sqrt{-\\Delta_g}} f|\\!|_{L^q} \\lesssim |t|^{-n(\\frac{1}{2}-\\frac{1}{q})} |\\!|f|\\!|_{L^p}',
    color: 'matrix-green',
    animation: 'wave'
  },
  {
    id: 'wellposedness',
    title: '适定性理论',
    icon: Brain,
    description: '粗粒度解的存在唯一性，以及从弱解到强解的正则性提升机制。',
    formula: '\\frac{\\partial u}{\\partial t} + (u \\cdot \\nabla)u = -\\frac{1}{\\rho}\\nabla p + \\nu\\Delta u',
    color: 'fluid-cyan',
    animation: 'wave'
  },
  {
    id: 'stability',
    title: '稳定性分析',
    icon: Sparkles,
    description: '非线性扰动下稳态解的谱分析与指数稳定性证明。',
    formula: '\\sigma(L) \\subset \\{ z \\in \\mathbb{C} : \\text{Re}(z) \\leq -\\delta < 0 \\}',
    color: 'energy-orange',
    animation: 'chaos'
  }
];

export default function NonlinearAnalysisSection() {
  const { ref, controls, containerVariants, itemVariants } = useSectionAnimation();

  return (
    <section
      id="nonlinear"
      ref={ref}
      className="relative py-24 overflow-hidden bg-midnight/30"
    >
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
      
      <div className="container mx-auto px-4 relative">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center mb-16"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center space-x-2 glass-card px-4 py-2 mb-6">
            <span className="w-2 h-2 rounded-full bg-math-purple animate-pulse" />
            <span className="text-math-purple text-sm font-medium">非线性分析领域</span>
          </motion.div>
          
          <motion.h2 variants={itemVariants} className="section-title">
            非线性分析的深刻洞察
          </motion.h2>
          
          <motion.p variants={itemVariants} className="section-subtitle mx-auto">
            从混沌到秩序，从奇异性到正则性，探索非线性世界的数学规律。
          </motion.p>
        </motion.div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          <motion.div variants={containerVariants} initial="hidden" animate="visible">
            <motion.div variants={itemVariants} className="glass-card p-6 mb-6">
              <h3 className="font-serif-sc text-2xl font-bold text-flow-white mb-4">
                混沌理论与蝴蝶效应
              </h3>
              <p className="text-light-slate mb-6">
                韦东奕教授在非线性动力系统领域的研究揭示了确定性系统内在的随机性。
                通过精确的数学分析，他证明了即使是简单的三维自治系统也能产生复杂的混沌行为，
                这一发现对气象预报、气候变化等领域具有深远影响。
              </p>
              <ChaosAnimation width={600} height={300} />
            </motion.div>
          </motion.div>
          
          <motion.div variants={containerVariants} initial="hidden" animate="visible">
            <motion.div variants={itemVariants} className="glass-card p-6 mb-6">
              <h3 className="font-serif-sc text-2xl font-bold text-flow-white mb-4">
                波动方程与色散现象
              </h3>
              <p className="text-light-slate mb-6">
                在广义相对论框架下，韦东奕教授发展了新的傅里叶分析方法，
                成功证明了弯曲时空中波动方程的色散估计和局部能量衰减性质。
                这项工作为LIGO引力波数据分析提供了重要的理论支持。
              </p>
              <WaveAnimation width={600} height={300} />
            </motion.div>
          </motion.div>
        </div>
        
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {nonlinearTopics.map((topic, index) => {
            const Icon = topic.icon;
            return (
              <motion.div
                key={topic.id}
                variants={itemVariants}
                className="glass-card p-6 hover:scale-[1.02] transition-transform duration-300"
              >
                <div className="flex items-start space-x-4">
                  <div className={`w-12 h-12 rounded-xl bg-${topic.color}/20 flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-6 h-6 text-${topic.color}`} />
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-serif-sc text-xl font-bold text-${topic.color} mb-3`}>
                      {topic.title}
                    </h4>
                    <p className="text-light-slate text-sm mb-4 leading-relaxed">
                      {topic.description}
                    </p>
                    <div className="bg-deep-blue/50 rounded-xl p-4 overflow-x-auto">
                      <MathFormula formula={topic.formula} />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
        
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="mt-16"
        >
          <motion.div variants={itemVariants} className="glass-card p-8 text-center">
            <h3 className="font-serif-sc text-3xl font-bold mb-6 gradient-text">
              数学思想的力量
            </h3>
            <p className="text-light-slate text-lg max-w-3xl mx-auto leading-relaxed">
              非线性分析不仅仅是一套数学工具，更是一种思维方式。它教会我们，
              在这个复杂的世界里，简单的规律可以孕育出复杂的现象，
              而看似混沌的行为背后，往往隐藏着深刻的数学秩序。
              韦东奕教授的工作正是这种思想的完美体现——
              用最纯粹的数学，揭示自然界最深刻的奥秘。
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
