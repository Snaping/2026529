import { useSimStore, SIM_STEPS } from '@/store/simulation'
import { Play, Pause, ChevronRight, ChevronLeft, RotateCcw } from 'lucide-react'

export default function SimController() {
  const { currentStep, isPlaying, totalSteps, setStep, nextStep, prevStep, togglePlay } = useSimStore()

  const handleReset = () => {
    setStep(0)
    useSimStore.getState().setPlaying(false)
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 p-4">
      <div className="glass-panel max-w-3xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-block w-3 h-3 rounded-full"
              style={{ backgroundColor: SIM_STEPS[currentStep].highlightColor }}
            />
            <span className="font-body text-sm text-acid-cloud/80">
              步骤 {currentStep + 1}/{totalSteps}
            </span>
          </div>
          <h3 className="font-display text-base font-bold tracking-wide" style={{ color: SIM_STEPS[currentStep].highlightColor }}>
            {SIM_STEPS[currentStep].title}
          </h3>
        </div>

        <p className="text-sm text-acid-cloud/60 mb-4 leading-relaxed">
          {SIM_STEPS[currentStep].description}
        </p>

        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={handleReset}
            className="p-2 rounded-full text-acid-cloud/50 hover:text-acid-yellow hover:bg-acid-yellow/10 transition-all"
          >
            <RotateCcw size={18} />
          </button>
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className="p-2 rounded-full text-acid-cloud/50 hover:text-acid-sky hover:bg-acid-sky/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={togglePlay}
            className="p-3 rounded-full bg-acid-yellow/20 text-acid-yellow border border-acid-yellow/30 hover:bg-acid-yellow/30 transition-all"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button
            onClick={nextStep}
            disabled={currentStep === totalSteps - 1}
            className="p-2 rounded-full text-acid-cloud/50 hover:text-acid-sky hover:bg-acid-sky/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="flex gap-1.5">
          {SIM_STEPS.map((step, idx) => (
            <button
              key={step.id}
              onClick={() => setStep(idx)}
              className="flex-1 h-2 rounded-full transition-all duration-500"
              style={{
                backgroundColor: idx <= currentStep ? step.highlightColor : 'rgba(255,255,255,0.1)',
                boxShadow: idx === currentStep ? `0 0 10px ${step.highlightColor}50` : 'none',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
