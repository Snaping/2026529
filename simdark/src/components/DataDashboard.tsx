import { useSimulationStore } from '../store/simulationStore';
import { Activity, Zap, Atom, Target, Timer } from 'lucide-react';

export default function DataDashboard() {
  const { statistics, params, simulationTime, particles } = useSimulationStore();

  const virialRatio =
    statistics.potentialEnergy !== 0
      ? (2 * statistics.kineticEnergy) / Math.abs(statistics.potentialEnergy)
      : 0;

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 px-5 py-2.5 rounded-xl transition-all duration-300"
      style={{
        background: 'var(--color-bg-card)',
        borderColor: 'var(--color-border)',
        borderWidth: '1px',
        backdropFilter: 'blur(16px)',
      }}
    >
      <StatItem
        icon={<Timer size={13} />}
        label="时间"
        value={simulationTime.toFixed(2)}
        color="var(--color-cyan)"
      />
      <Divider />
      <StatItem
        icon={<Atom size={13} />}
        label="粒子"
        value={String(particles.length)}
        color="var(--color-cyan)"
      />
      <Divider />
      <StatItem
        icon={<Target size={13} />}
        label="最大密度"
        value={statistics.maxLocalDensity.toFixed(3)}
        color="var(--color-orange)"
      />
      <Divider />
      <StatItem
        icon={<Activity size={13} />}
        label="位力比 2K/|U|"
        value={virialRatio.toFixed(3)}
        color={Math.abs(virialRatio - 1) < 0.2 ? '#4ade80' : 'var(--color-orange)'}
      />
      <Divider />
      <StatItem
        icon={<Zap size={13} />}
        label="总能量"
        value={statistics.totalEnergy.toFixed(1)}
        color="var(--color-text-dim)"
      />
    </div>
  );
}

function StatItem({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span style={{ color }}>{icon}</span>
      <div className="flex flex-col">
        <span
          className="text-[9px] tracking-wider uppercase"
          style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-display)' }}
        >
          {label}
        </span>
        <span
          className="text-xs font-mono font-semibold"
          style={{ color, fontFamily: 'var(--font-display)' }}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

function Divider() {
  return (
    <div
      className="w-px h-6"
      style={{ background: 'var(--color-border)' }}
    />
  );
}
