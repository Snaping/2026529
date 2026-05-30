import { useSimulationStore, type Phase } from '@/store/useSimulationStore'

const phases: { key: Phase; title: string; icon: string; desc: string }[] = [
  {
    key: 'crest',
    title: '波峰来临',
    icon: '🌊',
    desc: '海浪波峰到达气室开口，水柱被推升至最高位置，压缩气室内空气向上流动。',
  },
  {
    key: 'falling',
    title: '排气做功',
    icon: '💨',
    desc: '压缩空气高速通过涡轮向上排出，推动威尔斯涡轮旋转，带动发电机发电。',
  },
  {
    key: 'trough',
    title: '波谷来临',
    icon: '🔻',
    desc: '海浪波谷到达，水柱降至最低位置，气室内部产生负压，外部空气被吸入。',
  },
  {
    key: 'rising',
    title: '进气做功',
    icon: '🔄',
    desc: '外部空气被吸入气室，气流再次通过涡轮，威尔斯涡轮凭借对称翼型保持同向旋转，继续发电。',
  },
]

export default function PrinciplePanel() {
  const currentPhase = useSimulationStore((s) => s.currentPhase)

  return (
    <div className="bg-[#0D1F3C]/80 backdrop-blur-sm rounded-xl border border-white/10 p-4 space-y-3">
      <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">工作原理</h3>
      <div className="space-y-2">
        {phases.map((p, idx) => {
          const isActive = currentPhase === p.key
          return (
            <div
              key={p.key}
              className={`relative rounded-lg border p-3 transition-all duration-500 ${
                isActive
                  ? 'border-[#00E5A0]/60 bg-[#00E5A0]/10 shadow-[0_0_15px_rgba(0,229,160,0.15)]'
                  : 'border-white/5 bg-white/[0.02]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div
                  className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    isActive
                      ? 'bg-[#00E5A0]/20 text-[#00E5A0]'
                      : 'bg-white/5 text-white/30'
                  }`}
                >
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm">{p.icon}</span>
                    <span
                      className={`text-sm font-medium ${
                        isActive ? 'text-[#00E5A0]' : 'text-white/50'
                      }`}
                    >
                      {p.title}
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      isActive ? 'text-white/70' : 'text-white/30'
                    }`}
                  >
                    {p.desc}
                  </p>
                </div>
              </div>
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-[#00E5A0] rounded-full" />
              )}
            </div>
          )
        })}
      </div>

      <div className="pt-2 border-t border-white/5">
        <p className="text-[10px] text-white/30 leading-relaxed">
          威尔斯涡轮（Wells Turbine）是对称翼型叶片涡轮，无论气流方向如何均保持同向旋转，是OWC装置的核心发电部件。
        </p>
      </div>
    </div>
  )
}
