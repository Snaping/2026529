import { useSimulationStore } from '@/store/simulationStore';
import { Gauge, TrendingUp, Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

function CircularGauge({ value, max, label, unit, color }: {
  value: number;
  max: number;
  label: string;
  unit: string;
  color: string;
}) {
  const pct = Math.min(value / max, 1);
  const angle = pct * 270 - 135;
  const r = 38;
  const circumference = 2 * Math.PI * r * (270 / 360);
  const strokeDash = pct * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-[135deg]">
          <circle cx="50" cy="50" r={r} fill="none" stroke="#1a2a40" strokeWidth="6" strokeDasharray={`${circumference} ${2 * Math.PI * r - circumference}`} strokeLinecap="round" />
          <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="6" strokeDasharray={`${strokeDash} ${2 * Math.PI * r - strokeDash}`} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
          <span className="text-lg font-bold font-mono" style={{ color }}>{value.toFixed(3)}</span>
          <span className="text-[9px] text-[#8899aa]">{unit}</span>
        </div>
      </div>
      <span className="text-[10px] text-[#8899aa] mt-1">{label}</span>
    </div>
  );
}

function DataCard({ label, value, unit, color }: {
  label: string;
  value: string;
  unit: string;
  color: string;
}) {
  return (
    <div className="bg-[#0d1f35] rounded-lg p-2.5">
      <div className="text-[10px] text-[#8899aa] mb-0.5">{label}</div>
      <div className="flex items-baseline gap-1">
        <span className="text-base font-bold font-mono" style={{ color }}>{value}</span>
        <span className="text-[10px] text-[#8899aa]">{unit}</span>
      </div>
    </div>
  );
}

export default function DataDashboard() {
  const result = useSimulationStore((s) => s.result);
  const cpCurve = useSimulationStore((s) => s.cpCurve);
  const tipSpeedRatio = useSimulationStore((s) => s.result?.tipSpeedRatio ?? 0);
  const powerHistory = useSimulationStore((s) => s.powerHistory);

  if (!result) return null;

  return (
    <div className="glass-panel p-4 rounded-xl h-full overflow-y-auto">
      <h2 className="text-sm font-bold text-[#E8F0FE] mb-3 flex items-center gap-2">
        <Gauge size={16} className="text-[#00E5CC]" />
        数据仪表盘
      </h2>

      <div className="flex justify-around mb-4">
        <CircularGauge value={result.powerCoefficient} max={0.593} label="Cp 功率系数" unit="" color="#00E5CC" />
        <CircularGauge value={result.thrustCoefficient} max={1.0} label="Ct 推力系数" unit="" color="#FF6B35" />
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <DataCard label="轴功率" value={(result.totalPower / 1000).toFixed(2)} unit="kW" color="#00E5CC" />
        <DataCard label="发电功率" value={(result.electricPower / 1000).toFixed(2)} unit="kW" color="#FFD700" />
        <DataCard label="机械损耗" value={(result.mechanicalLoss / 1000).toFixed(2)} unit="kW" color="#FF6B35" />
        <DataCard label="发电机损耗" value={(result.generatorLoss / 1000).toFixed(2)} unit="kW" color="#FF4488" />
        <DataCard label="总推力" value={(result.totalThrust / 1000).toFixed(2)} unit="kN" color="#E8F0FE" />
        <DataCard label="尖速比 λ" value={result.tipSpeedRatio.toFixed(2)} unit="" color="#00E5CC" />
      </div>

      <div className="mb-4">
        <div className="text-xs text-[#8899aa] mb-2 flex items-center gap-1.5">
          <TrendingUp size={12} />
          Cp-λ 特性曲线
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2 h-36">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={cpCurve} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2a40" />
              <XAxis dataKey="tsr" tick={{ fontSize: 9, fill: '#8899aa' }} stroke="#1a2a40" />
              <YAxis tick={{ fontSize: 9, fill: '#8899aa' }} stroke="#1a2a40" domain={[0, 0.6]} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0d1f35', border: '1px solid #1a2a40', borderRadius: 8, fontSize: 11 }}
                labelStyle={{ color: '#8899aa' }}
                itemStyle={{ color: '#00E5CC' }}
                formatter={(value: number) => [value.toFixed(4), 'Cp']}
                labelFormatter={(label: number) => `λ = ${label}`}
              />
              <Area type="monotone" dataKey="cp" stroke="#00E5CC" fill="#00E5CC" fillOpacity={0.1} strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-between text-[9px] text-[#556677] mt-1">
          <span>尖速比 λ (TSR)</span>
          <span>Betz极限 = 0.593</span>
        </div>
      </div>

      {powerHistory.length > 2 && (
        <div>
          <div className="text-xs text-[#8899aa] mb-2 flex items-center gap-1.5">
            <Activity size={12} />
            实时功率
          </div>
          <div className="bg-[#0d1f35] rounded-lg p-2 h-24">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={powerHistory} margin={{ top: 5, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a2a40" />
                <YAxis tick={{ fontSize: 9, fill: '#8899aa' }} stroke="#1a2a40" />
                <Line type="monotone" dataKey="power" stroke="#00E5CC" strokeWidth={1.5} dot={false} name="轴功率" />
                <Line type="monotone" dataKey="electric" stroke="#FFD700" strokeWidth={1.5} dot={false} name="电功率" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
