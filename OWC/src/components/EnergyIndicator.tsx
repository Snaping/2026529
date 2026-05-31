import { Zap, Fan, Wind, Droplets } from 'lucide-react'
import useOWCStore from '@/store/owcStore'

interface MetricCardProps {
  icon: React.ReactNode
  label: string
  value: string
  unit: string
  color: string
  percentage: number
}

function MetricCard({ icon, label, value, unit, color, percentage }: MetricCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-slate-700/30 bg-slate-800/30 p-2.5">
      <div className="relative">
        <svg width="40" height="40" viewBox="0 0 40 40">
          <circle
            cx="20"
            cy="20"
            r="16"
            fill="none"
            stroke="rgba(100,116,139,0.2)"
            strokeWidth="3"
          />
          <circle
            cx="20"
            cy="20"
            r="16"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={`${percentage * 100.5} ${100.5}`}
            transform="rotate(-90 20 20)"
            style={{ transition: 'stroke-dasharray 0.3s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center" style={{ color }}>
          {icon}
        </div>
      </div>
      <div>
        <div className="text-[10px] text-slate-500">{label}</div>
        <div className="flex items-baseline gap-1">
          <span className="text-sm font-bold text-slate-200">{value}</span>
          <span className="text-[10px] text-slate-500">{unit}</span>
        </div>
      </div>
    </div>
  )
}

export default function EnergyIndicator() {
  const { turbineRPM, powerOutput, airflowSpeed, waveHeight, currentPhase } = useOWCStore()

  const maxRPM = 120
  const maxPower = 50
  const maxAirflow = 1.5

  const rpmPct = Math.min(1, turbineRPM / maxRPM)
  const powerPct = Math.min(1, powerOutput / maxPower)
  const airflowPct = Math.min(1, Math.abs(airflowSpeed) / maxAirflow)
  const wavePct = Math.min(1, waveHeight / 3)

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/70 backdrop-blur-sm p-4">
      <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
        <Zap size={14} className="text-amber-400" />
        能量指标
      </h3>

      <div className="grid grid-cols-2 gap-2">
        <MetricCard
          icon={<Droplets size={14} />}
          label="波高"
          value={waveHeight.toFixed(1)}
          unit="m"
          color="#0ea5e9"
          percentage={wavePct}
        />
        <MetricCard
          icon={<Wind size={14} />}
          label="气流速度"
          value={Math.abs(airflowSpeed).toFixed(2)}
          unit="m/s"
          color={currentPhase === 'compression' ? '#fbbf24' : '#60a5fa'}
          percentage={airflowPct}
        />
        <MetricCard
          icon={<Fan size={14} />}
          label="涡轮转速"
          value={turbineRPM.toFixed(0)}
          unit="RPM"
          color="#f97316"
          percentage={rpmPct}
        />
        <MetricCard
          icon={<Zap size={14} />}
          label="功率输出"
          value={powerOutput.toFixed(1)}
          unit="kW"
          color="#10b981"
          percentage={powerPct}
        />
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-700/40">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] text-slate-500">当前阶段</span>
          <span
            className={`text-[10px] font-bold ${
              currentPhase === 'compression' ? 'text-amber-400' : 'text-blue-400'
            }`}
          >
            {currentPhase === 'compression' ? '压缩排气 ↑' : '膨胀吸气 ↓'}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-700/40 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${airflowPct * 100}%`,
              background:
                currentPhase === 'compression'
                  ? 'linear-gradient(90deg, #f59e0b, #fbbf24)'
                  : 'linear-gradient(90deg, #3b82f6, #60a5fa)',
            }}
          />
        </div>

        <div className="mt-3">
          <div className="text-[10px] text-slate-500 mb-1">能量转换效率</div>
          <div className="flex items-center gap-1">
            {[
              { label: '波浪→气动', pct: Math.min(95, 40 + wavePct * 55) },
              { label: '气动→机械', pct: Math.min(80, 30 + airflowPct * 50) },
              { label: '机械→电能', pct: Math.min(90, 35 + rpmPct * 55) },
            ].map((item, i) => (
              <div key={i} className="flex-1">
                <div className="h-1 rounded-full bg-slate-700/40 overflow-hidden mb-0.5">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${item.pct}%`,
                      background:
                        i === 0
                          ? '#0ea5e9'
                          : i === 1
                            ? '#fbbf24'
                            : '#10b981',
                    }}
                  />
                </div>
                <div className="text-[8px] text-slate-600 text-center">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
