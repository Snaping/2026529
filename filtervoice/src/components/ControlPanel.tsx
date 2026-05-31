
import React from 'react';
import { Mic, MicOff, Filter, Sliders } from 'lucide-react';
import { FilterType } from '@/hooks/useAudioProcessor';

interface ControlPanelProps {
  isRecording: boolean;
  filterType: FilterType;
  cutoffFrequency: number;
  Q: number;
  sampleRate: number;
  onStart: () => void;
  onStop: () => void;
  onFilterTypeChange: (type: FilterType) => void;
  onCutoffChange: (freq: number) => void;
  onQChange: (q: number) => void;
}

const filterOptions: { value: FilterType; label: string; description: string }[] = [
  { value: 'none', label: '关闭', description: '不使用滤波器' },
  { value: 'lowpass', label: '低通', description: '允许低频通过' },
  { value: 'highpass', label: '高通', description: '允许高频通过' },
  { value: 'bandpass', label: '带通', description: '允许特定频段通过' },
];

const ControlPanel: React.FC<ControlPanelProps> = ({
  isRecording,
  filterType,
  cutoffFrequency,
  Q,
  sampleRate,
  onStart,
  onStop,
  onFilterTypeChange,
  onCutoffChange,
  onQChange,
}) => {
  return (
    <div className="bg-slate-800/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50">
      <div className="flex items-center gap-2 mb-6">
        <Sliders className="w-5 h-5 text-cyan-400" />
        <h2 className="text-lg font-semibold text-white">控制面板</h2>
      </div>

      <div className="mb-6">
        <button
          onClick={isRecording ? onStop : onStart}
          className={`w-full py-4 px-6 rounded-xl font-medium text-white transition-all duration-300 flex items-center justify-center gap-3 ${
            isRecording
              ? 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 shadow-lg shadow-red-500/30'
              : 'bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 shadow-lg shadow-cyan-500/30'
          }`}
        >
          {isRecording ? (
            <>
              <MicOff className="w-5 h-5" />
              停止采集
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" />
              开始采集
            </>
          )}
        </button>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-medium text-slate-300">滤波器类型</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => onFilterTypeChange(option.value)}
                className={`py-3 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                  filterType === option.value
                    ? 'bg-purple-500/20 border border-purple-500/50 text-purple-300'
                    : 'bg-slate-700/50 border border-slate-600/50 text-slate-400 hover:bg-slate-600/50'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {filterOptions.find((o) => o.value === filterType)?.description}
          </p>
        </div>

        {filterType !== 'none' && (
          <>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-slate-300">截止频率</span>
                <span className="text-sm font-mono text-cyan-400">
                  {cutoffFrequency >= 1000
                    ? `${(cutoffFrequency / 1000).toFixed(1)} kHz`
                    : `${cutoffFrequency} Hz`}
                </span>
              </div>
              <input
                type="range"
                min="20"
                max="20000"
                value={cutoffFrequency}
                onChange={(e) => onCutoffChange(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>20 Hz</span>
                <span>20 kHz</span>
              </div>
            </div>

            {filterType === 'bandpass' && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-300">Q 值 (品质因数)</span>
                  <span className="text-sm font-mono text-purple-400">{Q.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="10"
                  step="0.1"
                  value={Q}
                  onChange={(e) => onQChange(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>0.1</span>
                  <span>10</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="mt-6 pt-6 border-t border-slate-700/50">
        <h3 className="text-sm font-medium text-slate-400 mb-3">系统状态</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="text-xs text-slate-500 mb-1">采样率</div>
            <div className="text-lg font-mono text-cyan-400">
              {(sampleRate / 1000).toFixed(1)}k
            </div>
          </div>
          <div className="bg-slate-900/50 rounded-lg p-3">
            <div className="text-xs text-slate-500 mb-1">麦克风</div>
            <div className={`text-lg font-medium ${isRecording ? 'text-green-400' : 'text-slate-500'}`}>
              {isRecording ? '● 活跃' : '○ 空闲'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
