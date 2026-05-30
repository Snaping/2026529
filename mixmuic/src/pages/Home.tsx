import { useEffect } from 'react';
import { AudioWaveform, Github } from 'lucide-react';
import { ControlPanel } from '@/components/ControlPanel';
import { ImpulseResponse } from '@/components/ImpulseResponse';
import { SpectrumAnalyzer } from '@/components/SpectrumAnalyzer';
import { RoomSimulation } from '@/components/RoomSimulation';
import { EducationPanel } from '@/components/EducationPanel';
import { useAppStore } from '@/store/useAppStore';

export default function Home() {
  const { updateImpulseResponse } = useAppStore();

  useEffect(() => {
    updateImpulseResponse();
  }, [updateImpulseResponse]);

  return (
    <div className="min-h-screen bg-bg-dark relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div 
          className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl"
          style={{ 
            background: 'radial-gradient(circle, rgba(0, 212, 255, 0.4) 0%, transparent 70%)',
            animation: 'pulse 8s ease-in-out infinite'
          }}
        />
        <div 
          className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full opacity-20 blur-3xl"
          style={{ 
            background: 'radial-gradient(circle, rgba(157, 78, 221, 0.4) 0%, transparent 70%)',
            animation: 'pulse 10s ease-in-out infinite reverse'
          }}
        />
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10 blur-3xl"
          style={{ 
            background: 'radial-gradient(circle, rgba(255, 158, 0, 0.3) 0%, transparent 70%)',
            animation: 'pulse 12s ease-in-out infinite'
          }}
        />
      </div>
      
      <header className="relative z-10 border-b border-white/10 backdrop-blur-sm bg-bg-dark/50">
        <div className="max-w-[1800px] mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <AudioWaveform className="w-8 h-8 text-neon-cyan" />
              <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-neon-purple animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white font-display neon-text-cyan">
                混响效果器模拟器
              </h1>
              <p className="text-xs text-gray-500 font-mono">
                Reverb Effect Simulator & Audio Visualizer
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="font-mono">实时音频处理</span>
            </div>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="p-2 rounded-lg border border-white/10 hover:border-white/30 hover:bg-white/5 transition-colors"
            >
              <Github className="w-5 h-5 text-gray-400 hover:text-white" />
            </a>
          </div>
        </div>
      </header>
      
      <main className="relative z-10 max-w-[1800px] mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-2 order-2 lg:order-1">
            <ControlPanel />
          </div>
          
          <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
            <div className="animate-fade-in" style={{ animationDelay: '0.05s' }}>
              <div className="glass-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white font-display">混响信号流</h2>
                    <p className="text-[10px] text-gray-500 font-mono">Dry → Convolution → Wet → Mix</p>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono">
                    <span className="text-neon-cyan">输入</span>
                    <span className="text-gray-600">→</span>
                    <span className="text-neon-purple">IR</span>
                    <span className="text-gray-600">→</span>
                    <span className="text-neon-amber">输出</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-white/5 border border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-neon-cyan/20 flex items-center justify-center">
                      <AudioWaveform className="w-4 h-4 text-neon-cyan" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-neon-cyan">干信号</div>
                      <div className="text-[9px] text-gray-500 font-mono">原始输入</div>
                    </div>
                  </div>
                  
                  <div className="flex-1 h-0.5 mx-2 bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-amber opacity-50" />
                  
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-neon-purple/20 flex items-center justify-center">
                      <span className="text-xs font-bold text-neon-purple">IR</span>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-neon-purple">卷积处理</div>
                      <div className="text-[9px] text-gray-500 font-mono">脉冲响应</div>
                    </div>
                  </div>
                  
                  <div className="flex-1 h-0.5 mx-2 bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-amber opacity-50" />
                  
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-neon-amber/20 flex items-center justify-center">
                      <AudioWaveform className="w-4 h-4 text-neon-amber" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-neon-amber">湿信号</div>
                      <div className="text-[9px] text-gray-500 font-mono">混响输出</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <RoomSimulation />
            <ImpulseResponse />
            <SpectrumAnalyzer />
          </div>
          
          <div className="lg:col-span-4 order-3">
            <EducationPanel />
          </div>
        </div>
      </main>
      
      <footer className="relative z-10 border-t border-white/10 mt-8 py-4">
        <div className="max-w-[1800px] mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xs text-gray-500 font-mono text-center md:text-left">
            <p>基于 Web Audio API | 卷积混响 | 实时频谱分析</p>
            <p className="mt-1">采样率: 44.1kHz | FFT 大小: 2048</p>
          </div>
          
          <div className="flex items-center gap-4 text-[10px] text-gray-500">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-neon-cyan" />
              <span>直达声</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-neon-amber" />
              <span>早期反射</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-neon-purple" />
              <span>后期混响</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
