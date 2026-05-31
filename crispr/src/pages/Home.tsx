import AnimationCanvas from '@/components/animation/AnimationCanvas'
import HeroSection from '@/components/ui/HeroSection'
import ControlBar from '@/components/ui/ControlBar'
import StageInfo from '@/components/ui/StageInfo'
import { useAnimationStore } from '@/store/useAnimationStore'

export default function Home() {
  const stage = useAnimationStore((s) => s.stage)

  return (
    <div className="relative w-full h-screen overflow-hidden bg-crispr-bg">
      <AnimationCanvas />

      {stage === 'IDLE' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse at center, rgba(10,14,39,0.85) 0%, rgba(10,14,39,0.6) 40%, transparent 70%)',
            }}
          />
          <HeroSection />
        </div>
      )}

      {stage !== 'IDLE' && (
        <div className="absolute top-20 right-6 w-72 z-20">
          <StageInfo />
        </div>
      )}

      <div className="absolute bottom-6 left-6 right-6 z-20">
        <ControlBar />
      </div>

      {stage !== 'IDLE' && (
        <div className="absolute top-20 left-6 z-20">
          <h2 className="font-display text-lg text-crispr-accent tracking-wider text-glow-accent">
            CRISPR-Cas9
          </h2>
          <p className="text-crispr-muted text-xs mt-1 font-body">
            基因编辑模拟
          </p>
        </div>
      )}
    </div>
  )
}
