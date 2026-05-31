import useOWCStore from '@/store/owcStore'

interface PrincipleStep {
  phase: 'compression' | 'expansion'
  title: string
  description: string
  icon: string
}

const steps: PrincipleStep[] = [
  {
    phase: 'compression',
    title: '1. 波浪上升 · 压缩空气',
    description:
      '海浪推动水柱上升，气室内空气被压缩，压力增大，迫使空气向上流经Wells涡轮。气流驱动涡轮叶片旋转，将气动能转化为机械能。',
    icon: '🌊',
  },
  {
    phase: 'compression',
    title: '2. 排气做功 · 涡轮旋转',
    description:
      '压缩空气从气室顶部排出，流经Wells涡轮。Wells涡轮是一种对称翼型涡轮，无论气流方向如何都能保持同一方向旋转，这是OWC系统的关键特性。',
    icon: '⚙️',
  },
  {
    phase: 'expansion',
    title: '3. 波浪下降 · 膨胀吸气',
    description:
      '海浪回落使水柱下降，气室内空气膨胀产生负压，外部空气被吸入气室。空气再次流经Wells涡轮，涡轮继续同向旋转。',
    icon: '🌬️',
  },
  {
    phase: 'expansion',
    title: '4. 吸气做功 · 持续发电',
    description:
      '吸入的空气同样驱动涡轮旋转，发电机将机械能转化为电能。整个波浪周期内涡轮持续单向旋转，实现稳定的电力输出。',
    icon: '⚡',
  },
]

export default function PrinciplePanel() {
  const { currentPhase } = useOWCStore()

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/70 backdrop-blur-sm p-4">
      <h3 className="text-sm font-bold text-slate-200 mb-3">工作原理</h3>
      <div className="space-y-2.5">
        {steps.map((step, i) => {
          const isActive = step.phase === currentPhase
          return (
            <div
              key={i}
              className={`rounded-lg border p-3 transition-all duration-500 ${
                isActive
                  ? 'border-cyan-500/40 bg-cyan-500/10 shadow-[0_0_12px_rgba(34,211,238,0.1)]'
                  : 'border-slate-700/30 bg-slate-800/30'
              }`}
            >
              <div className="flex items-start gap-2">
                <span className="text-base mt-0.5">{step.icon}</span>
                <div>
                  <h4
                    className={`text-xs font-bold mb-1 ${
                      isActive ? 'text-cyan-300' : 'text-slate-400'
                    }`}
                  >
                    {step.title}
                    {isActive && (
                      <span className="ml-1.5 inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                    )}
                  </h4>
                  <p
                    className={`text-[10px] leading-relaxed ${
                      isActive ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-700/40">
        <h4 className="text-xs font-bold text-slate-300 mb-2">Wells涡轮特性</h4>
        <p className="text-[10px] text-slate-400 leading-relaxed">
          Wells涡轮采用对称翼型叶片，其气动特性使得无论气流从哪个方向通过，涡轮都保持同一旋转方向。
          这意味着在OWC的压缩和膨胀两个半周期中，涡轮持续单向旋转，无需整流阀，大大简化了系统结构。
        </p>
      </div>
    </div>
  )
}
