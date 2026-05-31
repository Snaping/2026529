import { useAnimationStore } from '@/store/useAnimationStore'
import { Link } from 'react-router-dom'
import { Dna, ArrowRight } from 'lucide-react'

export default function HeroSection() {
  const stage = useAnimationStore((s) => s.stage)
  const setStage = useAnimationStore((s) => s.setStage)
  const setPlaying = useAnimationStore((s) => s.setPlaying)
  const reset = useAnimationStore((s) => s.reset)

  const handleStart = () => {
    reset()
    setStage('SCANNING')
    setPlaying(true)
  }

  return (
    <div className="relative z-10 flex flex-col items-center justify-center text-center pointer-events-none">
      <div className="animate-float mb-6">
        <div className="w-20 h-20 rounded-full bg-crispr-accent/10 border border-crispr-accent/30 flex items-center justify-center mx-auto">
          <Dna size={40} className="text-crispr-accent" />
        </div>
      </div>

      <h1 className="font-display text-5xl md:text-7xl font-bold text-white mb-3 tracking-wider">
        <span className="text-glow-accent text-crispr-accent">CRISPR</span>
        <span className="text-crispr-muted">-</span>
        <span className="text-crispr-cas9 text-glow-cas9">Cas9</span>
      </h1>

      <p className="font-body text-crispr-muted text-lg md:text-xl mb-2 tracking-wide">
        基因编辑模拟动画
      </p>

      <p className="font-body text-crispr-muted/60 text-sm max-w-lg mb-8">
        从Cas9蛋白扫描PAM序列到DNA双链切割，完整展现CRISPR-Cas9基因编辑的分子机制
      </p>

      {stage === 'IDLE' && (
        <button
          onClick={handleStart}
          className="pointer-events-auto group relative px-8 py-3 rounded-full bg-crispr-accent/10 border border-crispr-accent/40 text-crispr-accent font-display text-sm tracking-widest hover:bg-crispr-accent/20 hover:border-crispr-accent/60 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(0,255,200,0.2)]"
        >
          <span className="flex items-center gap-2">
            开始演示
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </span>
        </button>
      )}

      <Link
        to="/breakthroughs"
        className="pointer-events-auto mt-4 text-crispr-muted text-xs hover:text-crispr-accent transition-colors duration-200 flex items-center gap-1"
      >
        查看国内前沿成果
        <ArrowRight size={12} />
      </Link>
    </div>
  )
}
