import { useState, useEffect } from 'react'
import { useCarnotStore } from '@/store/carnotStore'
import { getPhaseInfo, type ProcessPhase } from '@/utils/thermodynamics'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { CycleData } from '@/utils/thermodynamics'

const PHASES: ProcessPhase[] = ['AB', 'BC', 'CD', 'DA']

function PistonSVG({ phase }: { phase: ProcessPhase }) {
  const isExpansion = phase === 'AB' || phase === 'BC'
  const info = getPhaseInfo(phase)
  const isIsothermal = info.type === 'isothermal'
  const animName = isExpansion ? 'piston-expand' : 'piston-compress'
  const gradId = `grad-${phase}`

  const gasFill = isIsothermal
    ? phase === 'AB' ? '#ef4444' : '#3b82f6'
    : `url(#${gradId})`

  return (
    <svg width="120" height="80" viewBox="0 0 120 80" className="overflow-visible">
      <defs>
        <linearGradient id={gradId} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <rect x="25" y="10" width="70" height="58" rx="4" fill="none" stroke="#475569" strokeWidth="2" />
      <rect x="25" y="10" width="70" height="4" rx="4" fill="#334155" />
      <rect x="27" y="36" width="66" height="30" fill={gasFill} opacity="0.35" />
      <g style={{ animation: `${animName} 2s ease-in-out infinite` }}>
        <rect x="27" y="28" width="66" height="6" rx="1" fill="#94a3b8" stroke="#64748b" strokeWidth="1" />
      </g>
      {phase === 'AB' && (
        <g>
          <polygon points="24,44 24,52 18,48" fill="#ef4444" />
          <line x1="6" y1="48" x2="24" y2="48" stroke="#ef4444" strokeWidth="2" />
          <text x="2" y="40" fill="#ef4444" fontSize="8" fontFamily="monospace">Q_H</text>
        </g>
      )}
      {phase === 'CD' && (
        <g>
          <polygon points="96,44 96,52 102,48" fill="#3b82f6" />
          <line x1="96" y1="48" x2="114" y2="48" stroke="#3b82f6" strokeWidth="2" />
          <text x="104" y="40" fill="#3b82f6" fontSize="8" fontFamily="monospace">Q_C</text>
        </g>
      )}
      {isExpansion ? (
        <g>
          <line x1="60" y1="26" x2="60" y2="8" stroke="#22c55e" strokeWidth="2" />
          <polygon points="56,10 64,10 60,4" fill="#22c55e" />
          <text x="65" y="6" fill="#22c55e" fontSize="7" fontFamily="monospace">W</text>
        </g>
      ) : (
        <g>
          <line x1="60" y1="8" x2="60" y2="26" stroke="#22c55e" strokeWidth="2" />
          <polygon points="56,24 64,24 60,30" fill="#22c55e" />
          <text x="65" y="6" fill="#22c55e" fontSize="7" fontFamily="monospace">W</text>
        </g>
      )}
    </svg>
  )
}

function PhaseEquation({ phase, T_H, T_C, cycle }: { phase: ProcessPhase; T_H: number; T_C: number; cycle: CycleData }) {
  switch (phase) {
    case 'AB':
      return <span>Q_H = nRT_H·ln(V_B/V_A) = {cycle.Q_H.toFixed(2)} J</span>
    case 'BC':
      return <span>TV<sup>γ-1</sup> = const, T: {T_H}K → {T_C}K</span>
    case 'CD':
      return <span>Q_C = nRT_C·ln(V_C/V_D) = {cycle.Q_C.toFixed(2)} J</span>
    case 'DA':
      return <span>TV<sup>γ-1</sup> = const, T: {T_C}K → {T_H}K</span>
  }
}

export default function ScienceExplainer() {
  const { currentPhase, T_H, T_C, cycle } = useCarnotStore()
  const [expanded, setExpanded] = useState<Set<ProcessPhase>>(new Set([currentPhase]))

  useEffect(() => {
    setExpanded(prev => new Set([...prev, currentPhase]))
  }, [currentPhase])

  const toggle = (phase: ProcessPhase) => {
    setExpanded(prev => {
      const next = new Set(prev)
      next.has(phase) ? next.delete(phase) : next.add(phase)
      return next
    })
  }

  return (
    <div className="space-y-3">
      <style>{`
        @keyframes piston-expand {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-14px); }
        }
        @keyframes piston-compress {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(14px); }
        }
      `}</style>
      {PHASES.map(phase => {
        const info = getPhaseInfo(phase)
        const isOpen = expanded.has(phase)
        const isActive = phase === currentPhase

        return (
          <div
            key={phase}
            onClick={() => toggle(phase)}
            className={cn(
              'bg-surface-light rounded-xl border transition-all duration-300 cursor-pointer',
              isActive ? 'border-opacity-100' : 'border-opacity-40 hover:border-opacity-80',
            )}
            style={{
              borderLeftWidth: '4px',
              borderLeftColor: info.color,
              boxShadow: isActive ? `0 0 12px 2px ${info.color}40` : 'none',
            }}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <span className="font-display font-semibold text-white">
                {phase[0]}→{phase[1]} {info.name}
              </span>
              {isOpen
                ? <ChevronUp size={18} className="text-gray-400" />
                : <ChevronDown size={18} className="text-gray-400" />}
            </div>
            {isOpen && (
              <div className="px-4 pb-4 space-y-3">
                <PistonSVG phase={phase} />
                <p className="text-sm text-gray-300 font-body">{info.description}</p>
                <p className="text-xs font-mono text-accent">
                  <PhaseEquation phase={phase} T_H={T_H} T_C={T_C} cycle={cycle} />
                </p>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
