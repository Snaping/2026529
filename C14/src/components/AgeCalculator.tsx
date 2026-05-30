import React from 'react';
import { Clock, Atom, Beaker, Calculator } from 'lucide-react';
import { HALF_LIFE_C14 } from '@/utils/carbonMath';

interface AgeCalculatorProps {
  selectedYears: number;
  setSelectedYears: (years: number) => void;
  inputRatio: number;
  setInputRatio: (ratio: number) => void;
  formattedYears: string;
  formattedRatio: string;
  formattedDecayed: string;
  formattedHalfLives: string;
  formattedAge: string;
  remainingRatio: number;
}

const StatCard = ({
  icon: Icon,
  label,
  value,
  unit,
  color,
  delay,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  unit?: string;
  color: string;
  delay: string;
}) => (
  <div
    className="glass-card p-5 animate-slide-up"
    style={{ animationDelay: delay }}
  >
    <div className="flex items-start gap-4">
      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={24} />
      </div>
      <div className="flex-1">
        <p className="text-gray-400 text-sm mb-1">{label}</p>
        <p className="text-2xl font-bold text-white font-display">
          {value}
          {unit && <span className="text-lg text-gray-400 ml-1">{unit}</span>}
        </p>
      </div>
    </div>
  </div>
);

export default function AgeCalculator({
  selectedYears,
  setSelectedYears,
  inputRatio,
  setInputRatio,
  formattedYears,
  formattedRatio,
  formattedDecayed,
  formattedHalfLives,
  formattedAge,
  remainingRatio,
}: AgeCalculatorProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '0.4s' }}>
        <h3 className="text-xl font-display font-bold text-gradient mb-4 flex items-center gap-2">
          <Clock size={22} />
          已知年代 → 计算剩余碳14
        </h3>

        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <label className="text-gray-300">选择年代</label>
            <span className="text-amber-400 font-semibold">
              {formattedYears} 年前
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="60000"
            step="100"
            value={selectedYears}
            onChange={(e) => setSelectedYears(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0</span>
            <span>30,000</span>
            <span>60,000</span>
          </div>
        </div>

        <div className="mb-4">
          <label className="text-gray-300 text-sm mb-2 block">或直接输入年代</label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              max="60000"
              value={selectedYears}
              onChange={(e) => setSelectedYears(Math.min(60000, Math.max(0, Number(e.target.value))))}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
            <span className="flex items-center text-gray-400">年前</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-500"
              style={{ width: `${remainingRatio}%` }}
            />
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-moss-400">剩余碳14: {formattedRatio}%</span>
            <span className="text-amber-400">已衰变: {formattedDecayed}%</span>
          </div>
        </div>
      </div>

      <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '0.5s' }}>
        <h3 className="text-xl font-display font-bold text-gradient mb-4 flex items-center gap-2">
          <Calculator size={22} />
          已知碳14比例 → 推算年代
        </h3>

        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <label className="text-gray-300">剩余碳14比例</label>
            <span className="text-amber-400 font-semibold">{inputRatio}%</span>
          </div>
          <input
            type="range"
            min="0.1"
            max="100"
            step="0.1"
            value={inputRatio}
            onChange={(e) => setInputRatio(Number(e.target.value))}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0.1%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>

        <div className="mb-4">
          <label className="text-gray-300 text-sm mb-2 block">或直接输入比例</label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0.1"
              max="100"
              step="0.1"
              value={inputRatio}
              onChange={(e) => setInputRatio(Math.min(100, Math.max(0.1, Number(e.target.value))))}
              className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
            <span className="flex items-center text-gray-400">%</span>
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-500/20 to-bronze-500/20 rounded-xl p-4 border border-amber-500/30">
          <div className="text-center">
            <p className="text-gray-400 text-sm mb-1">推算年代</p>
            <p className="text-3xl font-bold text-gradient font-display">
              {formattedAge} 年前
            </p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={Atom}
          label="碳14半衰期"
          value={HALF_LIFE_C14.toLocaleString()}
          unit="年"
          color="bg-indigo-600/30 text-indigo-400"
          delay="0.6s"
        />
        <StatCard
          icon={Clock}
          label="已过年数"
          value={formattedYears}
          unit="年"
          color="bg-amber-600/30 text-amber-400"
          delay="0.7s"
        />
        <StatCard
          icon={Beaker}
          label="经过半衰期"
          value={formattedHalfLives}
          unit="次"
          color="bg-moss-500/30 text-moss-400"
          delay="0.8s"
        />
        <StatCard
          icon={Calculator}
          label="剩余碳14"
          value={formattedRatio}
          unit="%"
          color="bg-bronze-500/30 text-bronze-400"
          delay="0.9s"
        />
      </div>
    </div>
  );
}
