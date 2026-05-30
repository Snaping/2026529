import React, { useState, useEffect, useCallback } from 'react';
import { Scene } from '../components/photosynthesis/Scene';
import { ParticleSystem } from '../components/photosynthesis/ParticleSystem';
import { DataMonitor } from '../components/photosynthesis/DataMonitor';
import { ReactionFormula } from '../components/photosynthesis/ReactionFormula';
import { ControlPanel } from '../components/photosynthesis/ControlPanel';
import { usePhotosynthesisStore } from '../store/usePhotosynthesisStore';
import { Leaf } from 'lucide-react';

export default function Home() {
  const { animation } = usePhotosynthesisStore();
  const [containerSize, setContainerSize] = useState({ width: 900, height: 600 });
  const containerRef = React.useRef<HTMLDivElement>(null);

  const updateSize = useCallback(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setContainerSize({
        width: Math.max(rect.width, 600),
        height: Math.max(rect.height, 400),
      });
    }
  }, []);

  useEffect(() => {
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [updateSize]);

  const isDay = animation.timeOfDay === 'day';

  return (
    <div
      className={`min-h-screen w-full transition-colors duration-2000 ${
        isDay
          ? 'bg-gradient-to-br from-sky-100 via-blue-50 to-emerald-50'
          : 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 py-6">
        <header className="text-center mb-6">
          <div className="inline-flex items-center gap-3 mb-3">
            <div
              className={`p-3 rounded-2xl shadow-lg ${
                isDay
                  ? 'bg-gradient-to-br from-green-400 to-emerald-500 shadow-green-500/30'
                  : 'bg-gradient-to-br from-emerald-500 to-green-600 shadow-emerald-500/30'
              }`}
            >
              <Leaf className="w-8 h-8 text-white" />
            </div>
            <h1
              className={`text-3xl md:text-4xl font-bold ${
                isDay ? 'text-gray-800' : 'text-white'
              }`}
            >
              植物光合作用演示
            </h1>
          </div>
          <p
            className={`text-lg ${
              isDay ? 'text-gray-600' : 'text-gray-300'
            }`}
          >
            探索光合作用的奥秘：光反应与暗反应的奇妙过程
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div
              ref={containerRef}
              className="relative w-full aspect-[3/2] rounded-3xl overflow-hidden shadow-2xl border-4 border-white/50"
            >
              <Scene
                timeOfDay={animation.timeOfDay}
                width={containerSize.width}
                height={containerSize.height}
              />
              <ParticleSystem
                width={containerSize.width}
                height={containerSize.height}
              />
              <div
                className={`absolute top-4 left-4 px-4 py-2 rounded-full text-sm font-medium backdrop-blur-md ${
                  isDay
                    ? 'bg-white/80 text-gray-800 shadow-lg'
                    : 'bg-slate-800/80 text-white shadow-lg'
                }`}
              >
                {isDay ? '☀️ 白天 - 光合作用进行中' : '🌙 夜晚 - 呼吸作用中'}
              </div>
              <div
                className={`absolute top-4 right-4 px-4 py-2 rounded-full text-sm font-medium backdrop-blur-md ${
                  isDay
                    ? 'bg-white/80 text-gray-800 shadow-lg'
                    : 'bg-slate-800/80 text-white shadow-lg'
                }`}
              >
                {animation.currentStage === 'light'
                  ? '💡 光反应阶段'
                  : animation.currentStage === 'dark'
                  ? '🌙 暗反应阶段'
                  : '⚡ 完整光合作用'}
              </div>
            </div>

            <ControlPanel />
          </div>

          <div className="space-y-6">
            <DataMonitor />
            <ReactionFormula />
          </div>
        </div>

        <footer
          className={`mt-8 text-center text-sm ${
            isDay ? 'text-gray-500' : 'text-gray-400'
          }`}
        >
          <p>
            生物教学演示动画 | 探索植物如何将光能转化为生命的能量
          </p>
        </footer>
      </div>
    </div>
  );
}
