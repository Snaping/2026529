import { useGameStore } from '@/store/gameStore'
import type { Difficulty } from '@/data/reactions'
import { DIFFICULTY_CONFIG } from '@/data/reactions'
import { FlaskConical, Thermometer, ArrowDown, ArrowUp, PlusCircle, MinusCircle, Snowflake } from 'lucide-react'
import type { DisturbanceType } from '@/data/reactions'

function getDisturbanceIcon(type: DisturbanceType, description: string) {
  if (type === 'concentration') {
    return description.includes('增加') ? <PlusCircle className="w-5 h-5" /> : <MinusCircle className="w-5 h-5" />
  }
  if (type === 'temperature') {
    return description.includes('升高') ? <Thermometer className="w-5 h-5" /> : <Snowflake className="w-5 h-5" />
  }
  if (type === 'pressure') {
    return description.includes('增大') ? <ArrowDown className="w-5 h-5" /> : <ArrowUp className="w-5 h-5" />
  }
  return <FlaskConical className="w-5 h-5" />
}

function getDisturbanceColor(type: DisturbanceType) {
  if (type === 'concentration') return 'from-green-500/20 to-green-500/5 border-green-500/40'
  if (type === 'temperature') return 'from-red-500/20 to-red-500/5 border-red-500/40'
  return 'from-blue-500/20 to-blue-500/5 border-blue-500/40'
}

function getDisturbanceIconColor(type: DisturbanceType) {
  if (type === 'concentration') return 'text-green-400'
  if (type === 'temperature') return 'text-red-400'
  return 'text-blue-400'
}

function getDisturbanceLabel(type: DisturbanceType) {
  if (type === 'concentration') return '浓度变化'
  if (type === 'temperature') return '温度变化'
  return '压强变化'
}

export default function DisturbanceBanner() {
  const disturbance = useGameStore((s) => s.currentDisturbance)
  const phase = useGameStore((s) => s.phase)
  const reaction = useGameStore((s) => s.currentReaction)

  if (!disturbance || !reaction) return null
  if (phase === 'start' || phase === 'settlement') return null

  const isVisible = phase === 'playing' || phase === 'guessing' || phase === 'result'
  const colorClasses = getDisturbanceColor(disturbance.type)
  const iconColor = getDisturbanceIconColor(disturbance.type)

  return (
    <div
      className={`
        absolute top-4 left-1/2 -translate-x-1/2 z-20
        transition-all duration-500
        ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}
      `}
    >
      <div className={`
        flex items-center gap-3 px-5 py-3 rounded-xl border
        bg-gradient-to-r ${colorClasses}
        backdrop-blur-sm
        shadow-lg
      `}>
        <span className={iconColor}>
          {getDisturbanceIcon(disturbance.type, disturbance.description)}
        </span>
        <div className="flex flex-col">
          <span className="text-[10px] uppercase tracking-widest text-gray-400">
            {getDisturbanceLabel(disturbance.type)}
          </span>
          <span className="text-sm font-semibold text-white">
            {disturbance.description}
          </span>
        </div>
      </div>
    </div>
  )
}
