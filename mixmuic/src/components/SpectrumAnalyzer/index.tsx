import { BarChart3 } from 'lucide-react';
import { SpectrumBars } from './SpectrumBars';
import { FrequencyCurve } from './FrequencyCurve';

export const SpectrumAnalyzer = () => {
  return (
    <div className="glass-card p-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="w-5 h-5 text-neon-purple" />
        <h2 className="text-lg font-semibold text-white font-display">
          频谱分析 (Spectrum Analysis)
        </h2>
      </div>
      
      <div className="space-y-3">
        <div>
          <div className="text-xs text-gray-400 mb-1">干信号 vs 湿信号 频谱对比</div>
          <SpectrumBars height={160} />
        </div>
        
        <div>
          <div className="text-xs text-gray-400 mb-1">混响频率响应曲线</div>
          <FrequencyCurve height={110} />
        </div>
      </div>
    </div>
  );
};

export default SpectrumAnalyzer;
