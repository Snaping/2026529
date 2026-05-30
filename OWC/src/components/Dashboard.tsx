import { useSimulationStore } from '@/store/useSimulationStore'

interface GaugeProps {
  label: string
  value: number
  unit: string
  max: number
  color: string
  decimals?: number
}

function Gauge({ label, value, unit, max, color, decimals = 1 }: GaugeProps) {
  const ratio = Math.min(Math.abs(value) / max, 1)
  const displayValue = Math.abs(value).toFixed(decimals)

  return (
    <div className="flex items-center gap-3 bg-white/[0.03] rounded-lg px-3 py-2.5">
      <div className="relative w-9 h-9 flex-shrink-0">
        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="3"
          />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeDasharray={`${ratio * 94.25} 94.25`}
            strokeLinecap="round"
            opacity={0.4 + ratio * 0.6}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[8px] text-white/40 font-mono">{unit}</span>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[10px] text-white/40 uppercase tracking-wider">{label}</div>
        <div className="text-lg font-mono font-bold" style={{ color }}>
          {displayValue}
          <span className="text-[10px] text-white/30 ml-1">{unit}</span>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { waterColumnDisplacement, chamberPressure, turbineRPM, instantPower } = useSimulationStore()

  return (
    <div className="bg-[#0D1F3C]/80 backdrop-blur-sm rounded-xl border border-white/10 p-4 space-y-3">
      <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">实时数据</h3>
      <div className="grid grid-cols-2 gap-2">
        <Gauge
          label="水柱位移"
          value={waterColumnDisplacement}
          unit="cm"
          max={50}
          color="#1E90FF"
        />
        <Gauge
          label="气室压力"
          value={chamberPressure}
          unit="kPa"
          max={8}
          color="#FF6B6B"
        />
        <Gauge
          label="涡轮转速"
          value={turbineRPM}
          unit="RPM"
          max={2000}
          color="#FFD700"
        />
        <Gauge
          label="瞬时功率"
          value={instantPower}
          unit="kW"
          max={100}
          color="#00E5A0"
        />
      </div>
    </div>
  )
}
