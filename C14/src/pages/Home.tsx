import ParticleBackground from '@/components/ParticleBackground';
import DecayCurve from '@/components/DecayCurve';
import AgeCalculator from '@/components/AgeCalculator';
import ArchaeologyDemo from '@/components/ArchaeologyDemo';
import PrincipleSection from '@/components/PrincipleSection';
import { useCarbonDating } from '@/hooks/useCarbonDating';
import { Atom, Github } from 'lucide-react';

export default function Home() {
  const carbonDating = useCarbonDating();

  return (
    <div className="min-h-screen relative">
      <ParticleBackground />

      <div className="relative z-10">
        <header className="py-16 px-4 text-center">
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-amber-500/10 border border-amber-500/30 mb-6">
              <Atom size={20} className="text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
              <span className="text-amber-400 text-sm font-medium">交互式科学科普</span>
            </div>
          </div>

          <h1 className="text-5xl md:text-7xl font-display font-black mb-4 animate-slide-up">
            <span className="text-gradient">放射性碳定年法</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-2 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            探索碳14衰变的奥秘
          </p>
          <p className="text-gray-400 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
            通过交互式动画和可视化图表，了解碳14定年法如何帮助考古学家
            测定古代遗物的年代，揭开历史的神秘面纱
          </p>
        </header>

        <main className="max-w-7xl mx-auto px-4 pb-16">
          <DecayCurve
            selectedYears={carbonDating.selectedYears}
            onYearChange={carbonDating.setSelectedYears}
            remainingRatio={carbonDating.remainingRatio}
          />

          <AgeCalculator
            selectedYears={carbonDating.selectedYears}
            setSelectedYears={carbonDating.setSelectedYears}
            inputRatio={carbonDating.inputRatio}
            setInputRatio={carbonDating.setInputRatio}
            formattedYears={carbonDating.formattedYears}
            formattedRatio={carbonDating.formattedRatio}
            formattedDecayed={carbonDating.formattedDecayed}
            formattedHalfLives={carbonDating.formattedHalfLives}
            formattedAge={carbonDating.formattedAge}
            remainingRatio={carbonDating.remainingRatio}
          />

          <ArchaeologyDemo />

          <PrincipleSection />
        </main>

        <footer className="border-t border-white/10 py-8 px-4">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-gray-400">
              <Atom size={18} className="text-amber-400" />
              <span className="text-sm">碳14定年法模拟动画 © 2026</span>
            </div>
            <p className="text-gray-500 text-sm text-center">
              本工具仅供教育科普用途，实际碳14定年需要专业实验室设备
            </p>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-gray-400 hover:text-amber-400 transition-colors"
            >
              <Github size={18} />
              <span className="text-sm">源代码</span>
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
