import { useCarnotStore } from '@/store/carnotStore';
import { Thermometer, Flame, Snowflake, Zap } from 'lucide-react';

export default function EfficiencyCalc() {
  const { T_H, T_C, cycle, setT_H, setT_C } = useCarnotStore();

  const handleT_H = (v: number) => {
    setT_H(v);
    if (T_C >= v - 10) setT_C(v - 10);
  };

  const handleT_C = (v: number) => {
    setT_C(v >= T_H - 10 ? T_H - 10 : v);
  };

  const eta = ((1 - T_C / T_H) * 100).toFixed(1);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
            <Flame className="h-4 w-4 text-amber-500" />
            高温热源 T_H
            <span className="ml-auto font-mono text-amber-400">{T_H} K</span>
          </label>
          <input
            type="range"
            min={400}
            max={1000}
            step={10}
            value={T_H}
            onChange={(e) => handleT_H(+e.target.value)}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-red-600 to-amber-400 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
            <Snowflake className="h-4 w-4 text-cyan-400" />
            低温热源 T_C
            <span className="ml-auto font-mono text-cyan-400">{T_C} K</span>
          </label>
          <input
            type="range"
            min={100}
            max={390}
            step={10}
            value={T_C}
            onChange={(e) => handleT_C(+e.target.value)}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-lg"
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 rounded-xl bg-surface-light p-6">
        <div className="flex items-center gap-2">
          <Thermometer className="h-5 w-5 text-cyan-400" />
          <span className="text-sm text-gray-400">卡诺效率</span>
        </div>
        <span
          className="font-display text-5xl font-bold text-cyan-400"
          style={{ fontFamily: 'Space Grotesk', textShadow: '0 0 20px rgba(34,211,238,0.5)' }}
        >
          {eta}%
        </span>
        <span className="font-mono text-xs text-gray-500">
          η = 1 - T_C/T_H = 1 - {T_C}/{T_H} = {eta}%
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-gray-700 bg-surface-light p-4" style={{ borderLeftWidth: 3, borderLeftColor: '#ef4444' }}>
          <Flame className="mb-2 h-4 w-4 text-red-500" />
          <p className="font-mono text-lg font-semibold text-white">{cycle.Q_H.toFixed(1)} J</p>
          <p className="text-xs text-gray-400">吸收热量</p>
        </div>
        <div className="rounded-xl border border-gray-700 bg-surface-light p-4" style={{ borderLeftWidth: 3, borderLeftColor: '#3b82f6' }}>
          <Snowflake className="mb-2 h-4 w-4 text-blue-500" />
          <p className="font-mono text-lg font-semibold text-white">{cycle.Q_C.toFixed(1)} J</p>
          <p className="text-xs text-gray-400">释放热量</p>
        </div>
        <div className="rounded-xl border border-gray-700 bg-surface-light p-4" style={{ borderLeftWidth: 3, borderLeftColor: '#22c55e' }}>
          <Zap className="mb-2 h-4 w-4 text-green-500" />
          <p className="font-mono text-lg font-semibold text-white">{cycle.W.toFixed(1)} J</p>
          <p className="text-xs text-gray-400">净做功</p>
        </div>
      </div>
    </div>
  );
}
