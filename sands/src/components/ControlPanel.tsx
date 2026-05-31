import React from 'react';
import { Play, Pause, SkipForward, RotateCcw, Cloud, Thermometer, Wind, Users, TreePine, Shield, Droplets, Gauge } from 'lucide-react';
import { EnvParams, GreenStrategy } from '../engine/types';

interface ControlPanelProps {
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onStep: () => void;
  onReset: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
  params: EnvParams;
  onParamsChange: (params: EnvParams) => void;
  strategy: GreenStrategy;
  onStrategyChange: (strategy: GreenStrategy) => void;
}

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  icon: React.ReactNode;
  onChange: (value: number) => void;
  colorClass: string;
}

const Slider: React.FC<SliderProps> = ({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  icon,
  onChange,
  colorClass,
}) => {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-amber-800">
          {icon}
          <span className="font-medium">{label}</span>
        </div>
        <span className={`font-mono font-bold ${colorClass}`}>
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer
                   [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:w-4
                   [&::-webkit-slider-thumb]:h-4
                   [&::-webkit-slider-thumb]:rounded-full
                   [&::-webkit-slider-thumb]:bg-gradient-to-br
                   [&::-webkit-slider-thumb]:from-green-400
                   [&::-webkit-slider-thumb]:to-green-600
                   [&::-webkit-slider-thumb]:shadow-md
                   [&::-webkit-slider-thumb]:cursor-pointer
                   [&::-webkit-slider-thumb]:transition-transform
                   [&::-webkit-slider-thumb]:hover:scale-110"
      />
    </div>
  );
};

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isRunning,
  onStart,
  onPause,
  onStep,
  onReset,
  speed,
  onSpeedChange,
  params,
  onParamsChange,
  strategy,
  onStrategyChange,
}) => {
  return (
    <div className="space-y-4">
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-amber-200">
        <h3 className="text-amber-900 font-bold text-sm mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-600"></span>
          模拟控制
        </h3>
        <div className="flex gap-2 mb-4">
          <button
            onClick={isRunning ? onPause : onStart}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium text-sm transition-all transform hover:scale-105 active:scale-95 ${
              isRunning
                ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg hover:shadow-orange-200'
                : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg hover:shadow-green-200'
            }`}
          >
            {isRunning ? <Pause size={16} /> : <Play size={16} />}
            {isRunning ? '暂停' : '开始'}
          </button>
          <button
            onClick={onStep}
            className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg font-medium text-sm bg-amber-100 text-amber-800 hover:bg-amber-200 transition-all transform hover:scale-105 active:scale-95"
          >
            <SkipForward size={16} />
            单步
          </button>
          <button
            onClick={onReset}
            className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg font-medium text-sm bg-stone-100 text-stone-700 hover:bg-stone-200 transition-all transform hover:scale-105 active:scale-95"
          >
            <RotateCcw size={16} />
            重置
          </button>
        </div>
        
        <Slider
          label="模拟速度"
          value={1000 - speed}
          min={50}
          max={950}
          unit="ms/帧"
          icon={<Gauge size={14} className="text-amber-600" />}
          onChange={(v) => onSpeedChange(1000 - v)}
          colorClass="text-amber-600"
        />
      </div>

      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-amber-200">
        <h3 className="text-amber-900 font-bold text-sm mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          环境参数
        </h3>
        <div className="space-y-3">
          <Slider
            label="年降水量"
            value={params.precipitation}
            min={0}
            max={800}
            unit="mm"
            icon={<Cloud size={14} className="text-blue-500" />}
            onChange={(v) => onParamsChange({ ...params, precipitation: v })}
            colorClass="text-blue-600"
          />
          <Slider
            label="年均气温"
            value={params.temperature}
            min={-10}
            max={40}
            unit="°C"
            icon={<Thermometer size={14} className="text-red-500" />}
            onChange={(v) => onParamsChange({ ...params, temperature: v })}
            colorClass="text-red-600"
          />
          <Slider
            label="风力强度"
            value={params.windSpeed}
            min={0}
            max={10}
            icon={<Wind size={14} className="text-cyan-500" />}
            onChange={(v) => onParamsChange({ ...params, windSpeed: v })}
            colorClass="text-cyan-600"
          />
          <Slider
            label="人类活动"
            value={params.humanActivity}
            min={0}
            max={10}
            icon={<Users size={14} className="text-purple-500" />}
            onChange={(v) => onParamsChange({ ...params, humanActivity: v })}
            colorClass="text-purple-600"
          />
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-green-200">
        <h3 className="text-green-800 font-bold text-sm mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          绿化策略
        </h3>
        <div className="space-y-3">
          <Slider
            label="植树造林"
            value={strategy.treePlanting}
            min={0}
            max={10}
            icon={<TreePine size={14} className="text-green-600" />}
            onChange={(v) => onStrategyChange({ ...strategy, treePlanting: v })}
            colorClass="text-green-700"
          />
          <Slider
            label="防沙工程"
            value={strategy.sandControl}
            min={0}
            max={10}
            icon={<Shield size={14} className="text-emerald-600" />}
            onChange={(v) => onStrategyChange({ ...strategy, sandControl: v })}
            colorClass="text-emerald-700"
          />
          <Slider
            label="生态补水"
            value={strategy.waterSupplement}
            min={0}
            max={10}
            icon={<Droplets size={14} className="text-sky-600" />}
            onChange={(v) => onStrategyChange({ ...strategy, waterSupplement: v })}
            colorClass="text-sky-700"
          />
        </div>
      </div>
    </div>
  );
};
