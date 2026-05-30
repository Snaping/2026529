
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FoodPyramid } from '../components/FoodPyramid';
import { EvolutionTimeline } from '../components/EvolutionTimeline';
import { ControlPanel } from '../components/ControlPanel';
import { useAnimation } from '../hooks/useAnimation';
import { Layers, Clock } from 'lucide-react';

type TabType = 'pyramid' | 'evolution';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('pyramid');
  const {
    isPlaying,
    speed,
    setSpeed,
    particles,
    currentEnergy,
    togglePlay,
    reset,
  } = useAnimation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900 text-white overflow-x-hidden">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-64 h-64 bg-green-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/5 rounded-full blur-3xl" />
      </div>

      <header className="relative z-10 pt-8 pb-4">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-2 bg-gradient-to-r from-green-300 via-emerald-300 to-teal-300 bg-clip-text text-transparent">
            🌿 生态能量金字塔
          </h1>
          <p className="text-white/60 text-lg">
            探索生态系统中能量流动的奥秘
          </p>
        </motion.div>

        <motion.div
          className="flex justify-center gap-4 mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <button
            onClick={() => setActiveTab('pyramid')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'pyramid'
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg shadow-green-500/30 text-white'
                : 'bg-white/10 hover:bg-white/20 text-white/70 hover:text-white'
            }`}
          >
            <Layers className="w-5 h-5" />
            能量金字塔
          </button>
          <button
            onClick={() => setActiveTab('evolution')}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'evolution'
                ? 'bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg shadow-green-500/30 text-white'
                : 'bg-white/10 hover:bg-white/20 text-white/70 hover:text-white'
            }`}
          >
            <Clock className="w-5 h-5" />
            演进历史
          </button>
        </motion.div>
      </header>

      <main className="relative z-10 px-4 pb-32">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
          className="max-w-6xl mx-auto mt-8"
        >
          {activeTab === 'pyramid' && (
            <FoodPyramid
              particles={particles}
              currentEnergy={currentEnergy}
              isPlaying={isPlaying}
            />
          )}
          {activeTab === 'evolution' && <EvolutionTimeline />}
        </motion.div>
      </main>

      {activeTab === 'pyramid' && (
        <ControlPanel
          isPlaying={isPlaying}
          speed={speed}
          onTogglePlay={togglePlay}
          onSpeedChange={setSpeed}
          onReset={reset}
        />
      )}

      <footer className="relative z-10 text-center py-6 text-white/40 text-sm">
        <p>🌍 保护生态环境，从了解开始</p>
      </footer>
    </div>
  );
}
