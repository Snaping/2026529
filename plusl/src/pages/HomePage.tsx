import { useState, useEffect } from 'react';
import { Sparkles, Globe, BookOpen, Zap } from 'lucide-react';
import { phenomenaData } from '../data/phenomena';
import PhenomenonCard from '../components/ui/PhenomenonCard';
import { cn } from '../lib/utils';

const stats = [
  { icon: Sparkles, label: '天文现象', value: '4+', color: 'text-star-cyan' },
  { icon: Globe, label: '互动演示', value: '100%', color: 'text-star-gold' },
  { icon: BookOpen, label: '原理详解', value: '专业', color: 'text-star-orange' },
  { icon: Zap, label: '实时计算', value: '秒级', color: 'text-nebula-pink' }
];

export default function HomePage() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className={cn(
            'transition-all duration-700 transform',
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          )}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-star-cyan/10 border border-star-cyan/30 mb-6">
              <Sparkles className="w-4 h-4 text-star-cyan animate-pulse" />
              <span className="text-star-cyan text-sm font-medium">探索宇宙的奥秘</span>
            </div>
            
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-star-white mb-6 leading-tight">
              <span className="bg-gradient-to-r from-star-cyan via-star-gold to-star-orange bg-clip-text text-transparent">
                天文动画演示平台
              </span>
            </h1>
            
            <p className="text-lg sm:text-xl text-star-white/70 max-w-3xl mx-auto mb-8 leading-relaxed">
              通过精美的动画演示和深入的原理分析，带你领略脉冲星、日食、行星轨道、引力透镜等奇妙的天文现象。
              每一个演示都基于真实的天文物理公式计算，让科学可视化触手可及。
            </p>
          </div>

          <div className={cn(
            'grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto mb-12 transition-all duration-700 delay-200',
            isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          )}>
            {stats.map((stat, index) => (
              <div
                key={index}
                className="glass-card p-4 text-center"
                style={{ animationDelay: `${index * 100 + 300}ms` }}
              >
                <stat.icon className={cn('w-6 h-6 mx-auto mb-2', stat.color)} />
                <div className="font-display text-2xl font-bold text-star-white mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-star-white/60">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className={cn(
          'mb-12 transition-all duration-700 delay-400',
          isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        )}>
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1 h-8 bg-gradient-to-b from-star-cyan to-star-gold rounded-full" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-star-white">
              天文现象演示
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {phenomenaData.map((phenomenon, index) => (
              <PhenomenonCard
                key={phenomenon.id}
                name={phenomenon.name}
                category={phenomenon.category}
                description={phenomenon.description}
                difficulty={phenomenon.difficulty}
                previewImage={phenomenon.previewImage}
                route={phenomenon.route}
                delay={index * 100 + 500}
              />
            ))}
          </div>
        </div>

        <div className={cn(
          'glass-card p-8 transition-all duration-700 delay-600',
          isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        )}>
          <div className="text-center mb-8">
            <h3 className="font-display text-2xl font-bold text-star-white mb-3">
              为什么选择我们的天文演示平台？
            </h3>
            <p className="text-star-white/70 max-w-2xl mx-auto">
              我们致力于将复杂的天文物理概念转化为直观易懂的可视化内容
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4">
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-star-cyan/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-star-cyan" />
              </div>
              <h4 className="font-display text-lg font-semibold text-star-white mb-2">
                精准计算
              </h4>
              <p className="text-sm text-star-white/60 leading-relaxed">
                所有演示均基于真实的天文物理公式，包括FFT频谱分析、开普勒方程、广义相对论引力透镜计算等。
              </p>
            </div>

            <div className="text-center p-4">
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-star-gold/10 flex items-center justify-center">
                <Globe className="w-6 h-6 text-star-gold" />
              </div>
              <h4 className="font-display text-lg font-semibold text-star-white mb-2">
                交互体验
              </h4>
              <p className="text-sm text-star-white/60 leading-relaxed">
                可调节的参数控制让你可以改变周期、质量、距离等变量，实时观察天文现象的变化。
              </p>
            </div>

            <div className="text-center p-4">
              <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-star-orange/10 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-star-orange" />
              </div>
              <h4 className="font-display text-lg font-semibold text-star-white mb-2">
                深度解析
              </h4>
              <p className="text-sm text-star-white/60 leading-relaxed">
                每个现象都配有详细的原理分析和数学公式，帮助你深入理解背后的物理机制。
              </p>
            </div>
          </div>
        </div>

        <div className={cn(
          'text-center mt-16 transition-all duration-700 delay-800',
          isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        )}>
          <p className="text-star-white/50 text-sm">
            🌟 点击上方任意卡片，开始你的天文探索之旅 🌟
          </p>
        </div>
      </div>
    </div>
  );
}
