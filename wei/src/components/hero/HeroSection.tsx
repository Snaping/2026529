import { motion } from 'framer-motion';
import { ChevronDown, Award, BookOpen, Zap } from 'lucide-react';
import { useSectionAnimation, scrollToSection } from '@/hooks/useScrollAnimation';
import { useFluidSimulation } from '@/hooks/useFluidSimulation';

export default function HeroSection() {
  const { ref, controls, containerVariants, itemVariants } = useSectionAnimation();
  
  const { canvasRef, handleMouseMove, handleMouseEnter, handleMouseLeave } = useFluidSimulation({
    width: 1200,
    height: 800,
    particleCount: 300,
    interactive: true
  });

  return (
    <section
      id="hero"
      ref={ref}
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
    >
      <div className="absolute inset-0 bg-deep-blue pointer-events-none">
        <div className="absolute inset-0 bg-gradient-radial from-navy/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-grid" />
      </div>
      
      <div className="absolute inset-0 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={1200}
          height={800}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="w-full h-full object-cover opacity-60 cursor-crosshair"
        />
      </div>
      
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-mask-top" />
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-mask-bottom" />
      </div>
      
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="container mx-auto px-4 relative z-10 text-center"
      >
        <motion.div variants={itemVariants} className="mb-6">
          <div className="inline-flex items-center space-x-2 glass-card px-4 py-2 mb-6">
            <Award className="w-5 h-5 text-fluid-cyan" />
            <span className="text-fluid-cyan text-sm font-medium">
              北京大学 · 数学科学学院
            </span>
          </div>
        </motion.div>
        
        <motion.h1
          variants={itemVariants}
          className="font-serif-sc text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight"
        >
          <span className="block bg-gradient-to-r from-flow-white via-fluid-cyan to-matrix-green bg-clip-text text-transparent">
            韦东奕
          </span>
          <span className="block text-3xl md:text-4xl lg:text-5xl mt-4 text-light-slate font-normal">
            流体力学与非线性分析的
          </span>
          <span className="block text-2xl md:text-3xl lg:text-4xl mt-2 gradient-text">
            数学之美
          </span>
        </motion.h1>
        
        <motion.p
          variants={itemVariants}
          className="max-w-3xl mx-auto text-lg md:text-xl text-light-slate mb-12 leading-relaxed"
        >
          从纳维-斯托克斯方程的正则性理论，到混沌系统的数学分析，
          <br className="hidden md:block" />
          探索自然界最普遍的流动现象，揭示宇宙最深层的数学规律。
        </motion.p>
        
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap justify-center gap-4 mb-16"
        >
          <button
            onClick={() => scrollToSection('fluids')}
            className="btn-primary flex items-center space-x-2"
          >
            <BookOpen className="w-5 h-5" />
            <span>探索理论突破</span>
          </button>
          <button
            onClick={() => scrollToSection('applications')}
            className="btn-glass flex items-center space-x-2"
          >
            <Zap className="w-5 h-5" />
            <span>查看实际应用</span>
          </button>
        </motion.div>
        
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
        >
          {[
            { number: '5+', label: '年深入研究', color: 'fluid-cyan' },
            { number: '20+', label: '篇学术论文', color: 'matrix-green' },
            { number: '6+', label: '个应用领域', color: 'math-purple' },
          ].map((stat, i) => (
            <div
              key={i}
              className="glass-card p-6 hover:scale-105 transition-transform"
            >
              <div className={`text-4xl md:text-5xl font-bold mb-2 text-${stat.color}`}>
                {stat.number}
              </div>
              <div className="text-light-slate text-sm">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-scroll-hint"
      >
        <button
          onClick={() => scrollToSection('fluids')}
          className="flex flex-col items-center text-light-slate hover:text-fluid-cyan transition-colors"
        >
          <span className="text-sm mb-2">向下滚动探索</span>
          <ChevronDown className="w-6 h-6" />
        </button>
      </motion.div>
    </section>
  );
}
