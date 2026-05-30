import { Gauge, Activity, Zap, ArrowRightLeft, Ruler } from 'lucide-react';
import type { MechanismState, MechanismParams, CollisionResult } from '../../kinematics/types';
import { radToDeg, formatNumber } from '../../utils/math';
import { calculateTransmissionAngle } from '../../kinematics/fourBar';
import { getCollisionRodNames } from '../../analysis/collision';

interface DataCardsProps {
  state: MechanismState;
  params: MechanismParams;
  collisions: CollisionResult[];
  hasCollision: boolean;
}

interface DataCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit?: string;
  color?: string;
  warning?: boolean;
}

function DataCard({ icon, label, value, unit, color = 'cyan', warning = false }: DataCardProps) {
  const colorClasses: Record<string, string> = {
    cyan: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
    green: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
    purple: 'text-purple-400 border-purple-500/30 bg-purple-500/10',
    orange: 'text-orange-400 border-orange-500/30 bg-orange-500/10',
    red: 'text-red-400 border-red-500/30 bg-red-500/10',
    slate: 'text-slate-400 border-slate-500/30 bg-slate-500/10',
  };

  return (
    <div className={`p-3 rounded-lg border ${colorClasses[color]} ${warning ? 'animate-pulse' : ''}`}>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-xs text-slate-400">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className={`font-mono text-lg font-bold ${colorClasses[color].split(' ')[0]}`}>
          {value}
        </span>
        {unit && <span className="text-xs text-slate-500">{unit}</span>}
      </div>
    </div>
  );
}

export default function DataCards({ state, params, collisions, hasCollision }: DataCardsProps) {
  const { angles, velocities, accelerations, isValid } = state;
  const transmissionAngle = calculateTransmissionAngle(angles);

  if (!isValid) {
    return (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
          实时数据
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="p-3 rounded-lg border border-slate-600/30 bg-slate-700/10 animate-pulse h-20" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
        实时数据
      </h3>
      
      <div className="grid grid-cols-2 gap-3">
        <DataCard
          icon={<Gauge className="w-4 h-4 text-cyan-400" />}
          label="曲柄角度 θ₂"
          value={formatNumber(radToDeg(angles.theta2), 1)}
          unit="°"
          color="cyan"
        />
        <DataCard
          icon={<Gauge className="w-4 h-4 text-emerald-400" />}
          label="连杆角度 θ₃"
          value={formatNumber(radToDeg(angles.theta3), 1)}
          unit="°"
          color="green"
        />
        <DataCard
          icon={<Gauge className="w-4 h-4 text-purple-400" />}
          label="摇杆角度 θ₄"
          value={formatNumber(radToDeg(angles.theta4), 1)}
          unit="°"
          color="purple"
        />
        <DataCard
          icon={<Ruler className="w-4 h-4 text-orange-400" />}
          label="传动角"
          value={formatNumber(radToDeg(transmissionAngle), 1)}
          unit="°"
          color={transmissionAngle < 0.26 || transmissionAngle > 2.88 ? 'red' : 'orange'}
          warning={transmissionAngle < 0.26 || transmissionAngle > 2.88}
        />
        <DataCard
          icon={<Zap className="w-4 h-4 text-emerald-400" />}
          label="连杆角速度 ω₃"
          value={formatNumber(velocities.omega3, 2)}
          unit="rad/s"
          color="green"
        />
        <DataCard
          icon={<Zap className="w-4 h-4 text-purple-400" />}
          label="摇杆角速度 ω₄"
          value={formatNumber(velocities.omega4, 2)}
          unit="rad/s"
          color="purple"
        />
        <DataCard
          icon={<Activity className="w-4 h-4 text-emerald-400" />}
          label="连杆角加速度 α₃"
          value={formatNumber(accelerations.alpha3, 2)}
          unit="rad/s²"
          color="green"
        />
        <DataCard
          icon={<Activity className="w-4 h-4 text-purple-400" />}
          label="摇杆角加速度 α₄"
          value={formatNumber(accelerations.alpha4, 2)}
          unit="rad/s²"
          color="purple"
        />
      </div>

      <div className="space-y-2">
        <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">
          杆件参数
        </h4>
        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="p-2 rounded bg-slate-700/30">
            <div className="text-xs text-slate-500">r₁</div>
            <div className="font-mono text-sm text-slate-300">{params.r1}</div>
          </div>
          <div className="p-2 rounded bg-cyan-500/10">
            <div className="text-xs text-cyan-500">r₂</div>
            <div className="font-mono text-sm text-cyan-400">{params.r2}</div>
          </div>
          <div className="p-2 rounded bg-emerald-500/10">
            <div className="text-xs text-emerald-500">r₃</div>
            <div className="font-mono text-sm text-emerald-400">{params.r3}</div>
          </div>
          <div className="p-2 rounded bg-purple-500/10">
            <div className="text-xs text-purple-500">r₄</div>
            <div className="font-mono text-sm text-purple-400">{params.r4}</div>
          </div>
        </div>
      </div>

      {hasCollision && collisions.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-medium text-red-400 uppercase tracking-wider flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4" />
            干涉警告
          </h4>
          {collisions.map((collision, index) => {
            const names = getCollisionRodNames(collision);
            return (
              <div
                key={index}
                className="p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-sm"
              >
                <div className="text-red-400 font-medium">
                  {names.rod1} 与 {names.rod2} 发生干涉
                </div>
                <div className="text-xs text-red-300/70 mt-1">
                  穿透深度: {formatNumber(collision.penetrationDepth, 1)} px
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
