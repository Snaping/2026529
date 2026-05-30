import React from 'react';
import { TrilobiteSVG } from '@/components/Trilobite/TrilobiteSVG';
import { Timeline } from '@/components/Timeline/Timeline';
import { PlayerControls } from '@/components/PlayerControls/PlayerControls';
import { InfoPanel } from '@/components/InfoPanel/InfoPanel';
import { EnvironmentChart } from '@/components/EnvironmentChart/EnvironmentChart';
import { EvolutionAnalysis } from '@/components/EvolutionAnalysis/EvolutionAnalysis';
import { ComparisonView } from '@/components/ComparisonView/ComparisonView';
import { useAnimation } from '@/hooks/useAnimation';
import { useStore } from '@/store/useStore';

const Home: React.FC = () => {
  useAnimation();
  const { currentPeriod } = useStore();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="absolute inset-0 pointer-events-none opacity-10">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-cyan-400 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      <header className="relative z-10 py-6 px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 
              className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              三叶虫形态演化
            </h1>
            <p className="text-slate-400 text-sm mt-1">寒武纪 → 二叠纪 · 3亿年演化历程</p>
          </div>
          <div 
            className="px-4 py-2 rounded-full text-sm font-medium"
            style={{ backgroundColor: currentPeriod?.color + '40' }}
          >
            <span style={{ color: currentPeriod?.color }}>
              {currentPeriod?.nameCN || '加载中...'}
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex flex-col h-[calc(100vh-140px)]">
        <div className="flex-1 flex items-center justify-center gap-8 px-8">
          <div className="hidden xl:block">
            <InfoPanel />
          </div>

          <div className="flex flex-col items-center">
            <div className="w-80 h-96 flex items-center justify-center">
              <TrilobiteSVG className="w-full h-full" />
            </div>
            
            <div className="mt-4">
              <PlayerControls />
            </div>
          </div>

          <div className="hidden xl:block w-80 space-y-4">
            <EnvironmentChart />
            <EvolutionAnalysis />
          </div>
        </div>

        <div className="xl:hidden px-4 pb-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoPanel />
            <div className="space-y-4">
              <EnvironmentChart />
              <EvolutionAnalysis />
            </div>
          </div>
        </div>

        <Timeline />
      </main>

      <ComparisonView />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Source+Serif+Pro:wght@400;600&display=swap');
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0) translateX(0);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-20px) translateX(10px);
            opacity: 0.8;
          }
        }
        
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Home;
