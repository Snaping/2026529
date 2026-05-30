import { useCarnotStore } from '@/store/carnotStore';
import { Flame, Snowflake, Cog } from 'lucide-react';

const phaseHighlight: Record<string, string> = {
  AB: 'QH',
  BC: 'W',
  CD: 'QC',
  DA: '',
};

function ArrowParticles({
  x1, y1, x2, y2, count = 5, color, active,
}: {
  x1: number; y1: number; x2: number; y2: number; count?: number; color: string; active: boolean;
}) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <circle
          key={i}
          r={3}
          fill={color}
          opacity={active ? 0.9 : 0.15}
        >
          <animateMotion
            path={`M${x1},${y1} L${x2},${y2}`}
            dur="1.5s"
            repeatCount="indefinite"
            begin={`${(i / count) * 1.5}s`}
          />
        </circle>
      ))}
    </>
  );
}

export default function EnergyFlow() {
  const { cycle, currentPhase, phaseProgress } = useCarnotStore();
  const active = phaseHighlight[currentPhase] ?? '';

  return (
    <div className="flex justify-center items-center p-4">
      <svg viewBox="0 0 380 400" className="w-full max-w-md">
        <rect x={120} y={10} width={140} height={70} rx={8} fill="#ef444420" stroke="#ef4444" strokeWidth={2} />
        <foreignObject x={120} y={10} width={140} height={70}>
          <div className="flex items-center justify-center gap-2 h-full text-red-500 font-bold text-sm">
            <Flame size={20} /> 高温热源
          </div>
        </foreignObject>

        <line x1={190} y1={85} x2={190} y2={155} stroke="#ef4444" strokeWidth={2} opacity={active === 'QH' ? 1 : 0.2} markerEnd="url(#arrowRed)" />
        <ArrowParticles x1={190} y1={90} x2={190} y2={150} color="#ef4444" active={active === 'QH'} />
        <text x={205} y={125} fill="#ef4444" fontSize={11} opacity={active === 'QH' ? 1 : 0.25}>Q_H={cycle.Q_H.toFixed(1)}J</text>

        <rect x={120} y={160} width={140} height={70} rx={8} fill="#f59e0b20" stroke="#f59e0b" strokeWidth={2} />
        <foreignObject x={120} y={160} width={140} height={70}>
          <div className="flex items-center justify-center gap-2 h-full text-amber-500 font-bold text-sm">
            <Cog size={20} className="animate-spin" /> 热机
          </div>
        </foreignObject>

        <line x1={190} y1={235} x2={190} y2={305} stroke="#3b82f6" strokeWidth={2} opacity={active === 'QC' ? 1 : 0.2} markerEnd="url(#arrowBlue)" />
        <ArrowParticles x1={190} y1={240} x2={190} y2={300} color="#3b82f6" active={active === 'QC'} />
        <text x={205} y={275} fill="#3b82f6" fontSize={11} opacity={active === 'QC' ? 1 : 0.25}>Q_C={cycle.Q_C.toFixed(1)}J</text>

        <line x1={265} y1={195} x2={340} y2={195} stroke="#22c55e" strokeWidth={2} opacity={active === 'W' ? 1 : 0.2} markerEnd="url(#arrowGreen)" />
        <ArrowParticles x1={270} y1={195} x2={335} y2={195} color="#22c55e" active={active === 'W'} />
        <text x={275} y={185} fill="#22c55e" fontSize={11} opacity={active === 'W' ? 1 : 0.25}>W={cycle.W.toFixed(1)}J</text>

        <rect x={120} y={310} width={140} height={70} rx={8} fill="#3b82f620" stroke="#3b82f6" strokeWidth={2} />
        <foreignObject x={120} y={310} width={140} height={70}>
          <div className="flex items-center justify-center gap-2 h-full text-blue-500 font-bold text-sm">
            <Snowflake size={20} /> 低温热源
          </div>
        </foreignObject>

        <defs>
          <marker id="arrowRed" markerWidth={8} markerHeight={6} refX={8} refY={3} orient="auto">
            <path d="M0,0 L8,3 L0,6" fill="#ef4444" />
          </marker>
          <marker id="arrowBlue" markerWidth={8} markerHeight={6} refX={8} refY={3} orient="auto">
            <path d="M0,0 L8,3 L0,6" fill="#3b82f6" />
          </marker>
          <marker id="arrowGreen" markerWidth={8} markerHeight={6} refX={8} refY={3} orient="auto">
            <path d="M0,0 L8,3 L0,6" fill="#22c55e" />
          </marker>
        </defs>

        <rect x={0} y={394} width={380 * phaseProgress} height={6} rx={3} fill="#f59e0b" opacity={0.6} />
      </svg>
    </div>
  );
}
