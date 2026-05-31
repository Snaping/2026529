import { useState, useEffect } from 'react';
import { Waves, Thermometer, Globe, Info, BookOpen } from 'lucide-react';
import HeatMapCanvas from '@/components/HeatMapCanvas';
import TimeControl from '@/components/TimeControl';
import ModeSelector from '@/components/ModeSelector';
import DisplayOptions from '@/components/DisplayOptions';
import RegionInfoPanel from '@/components/RegionInfoPanel';
import { useSimulationStore } from '@/store/useSimulationStore';
import { cn } from '@/lib/utils';

export default function Home() {
  const { mode } = useSimulationStore();
  const [canvasSize, setCanvasSize] = useState({ width: 900, height: 450 });

  useEffect(() => {
    const updateSize = () => {
      const maxWidth = Math.min(window.innerWidth - 80, 1100);
      const width = Math.max(600, maxWidth);
      setCanvasSize({
        width,
        height: width * 0.5,
      });
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const getModeBadge = () => {
    switch (mode) {
      case 'elnino':
      return (
        <span className="px-4 py-1.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-full text-white text-sm font-semibold shadow-lg shadow-orange-500/30">
        🌡️ 厄尔尼诺模式
        </span>
      );
      case 'lanina':
      return (
        <span className="px-4 py-1.5 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full text-white text-sm font-semibold shadow-lg shadow-blue-500/30">
        ❄️ 拉尼娜模式
        </span>
      );
      default:
      return (
        <span className="px-4 py-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full text-white text-sm font-semibold shadow-lg shadow-emerald-500/30">
        ☀️ 正常模式
        </span>
      );
    }
  };

  return (
    <div className="min-h-screen bg-grid relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8 animate-fadeIn">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="animate-float">
              <Waves className="w-12 h-12 text-cyan-400" />
            </div>
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-teal-400 bg-clip-text text-transparent text-shadow-glow">
                厄尔尼诺现象模拟器
              </h1>
              <p className="text-slate-400 text-lg mt-2">
                赤道太平洋海温异常可视化模拟系统
              </p>
            </div>
            <div className="animate-float" style={{ animationDelay: '0.5s' }}>
              <Globe className="w-12 h-12 text-blue-400" />
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            {getModeBadge()}
            <span className="text-slate-500">
              <Info size={16} className="inline mr-1" />
              实时模拟太平洋海温变化
            </span>
          </div>
        </header>

        <div className="space-y-6">
          <div className="animate-slideInLeft" style={{ animationDelay: '0.1s' }}>
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/50 via-blue-500/50 to-teal-500/50 rounded-2xl blur-xl opacity-50" />
                <div className="relative">
                  <HeatMapCanvas width={canvasSize.width} height={canvasSize.height} />
                </div>
              </div>
            </div>
          </div>

          <div className="animate-slideInRight" style={{ animationDelay: '0.2s' }}>
            <TimeControl />
          </div>

          <div className="animate-fadeIn" style={{ animationDelay: '0.3s' }}>
            <ModeSelector />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 animate-slideInLeft" style={{ animationDelay: '0.4s' }}>
              <DisplayOptions />
            </div>
            <div className="lg:col-span-2 animate-slideInRight" style={{ animationDelay: '0.5s' }}>
              <RegionInfoPanel />
            </div>
          </div>

          <div className="animate-fadeIn" style={{ animationDelay: '0.6s' }}>
            <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-slate-700/50">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <BookOpen size={20} className="text-cyan-400" />
                厄尔尼诺现象科普
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-cyan-400">什么是厄尔尼诺？</h4>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    厄尔尼诺（El Niño）是指赤道太平洋中东部海表温度大范围持续异常偏暖的现象。
                    "厄尔尼诺"一词来源于西班牙语，原意为"圣婴"。
                  </p>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    正常情况下，赤道太平洋盛行偏东风，洋面西侧为暖水区，东侧为冷水区。
                    当厄尔尼诺发生时，偏东风减弱，暖水向东扩展，冷水区减弱或消失。
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-orange-400">形成机制</h4>
                  <div className="space-y-2 text-sm text-slate-300">
                    <div className="flex items-start gap-2">
                  <Thermometer size={16} className="text-orange-400 mt-0.5 flex-shrink-0" />
                  <span>信风减弱或逆转，暖水向东流动</span>
                </div>
                <div className="flex items-start gap-2">
                  <Waves size={16} className="text-orange-400 mt-0.5 flex-shrink-0" />
                  <span>暖水堆积，海温升高</span>
                </div>
                <div className="flex items-start gap-2">
                  <Globe size={16} className="text-orange-400 mt-0.5 flex-shrink-0" />
                  <span>海洋与大气相互作用，形成正反馈</span>
                </div>
                <div className="flex items-start gap-2">
                  <Info size={16} className="text-orange-400 mt-0.5 flex-shrink-0" />
                  <span>上升流减弱，营养盐减少</span>
                </div>
              </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-blue-400">全球影响</h4>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    厄尔尼诺现象通过大气环流的遥相关，对全球气候产生深远影响：
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2 bg-slate-700/50 rounded-lg text-xs text-slate-300">
                      🌧️ 南美沿岸暴雨洪水
                    </div>
                    <div className="p-2 bg-slate-700/50 rounded-lg text-xs text-slate-300">
                      🔥 东南亚干旱
                    </div>
                    <div className="p-2 bg-slate-700/50 rounded-lg text-xs text-slate-300">
                      🐟 秘鲁渔业减产
                    </div>
                    <div className="p-2 bg-slate-700/50 rounded-lg text-xs text-slate-300">
                      🌪️ 台风路径变化
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-8 text-center text-slate-500 text-sm animate-fadeIn" style={{ animationDelay: '0.7s' }}>
          <p className="flex items-center justify-center gap-2">
            <Waves size={14} />
            <span>厄尔尼诺现象可视化模拟系统 • 基于物理模型演示</span>
            <Waves size={14} />
          </p>
        </footer>
      </div>
    </div>
  );
}