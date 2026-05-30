
import { useState } from 'react';
import { motion } from 'framer-motion';
import { TimelineNode } from './TimelineNode';
import { evolutionPeriods } from '../../data/evolution';

export const EvolutionTimeline = () => {
  const [activePeriod, setActivePeriod] = useState<number | null>(null);

  return (
    <div className="w-full max-w-3xl mx-auto">
      <motion.div
        className="text-center mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-3xl font-bold text-white mb-2">
          🌍 食物链演进历史
        </h2>
        <p className="text-white/60">
          探索地球40亿年生命演化中食物链的变迁
        </p>
      </motion.div>

      <div className="relative">
        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
          {evolutionPeriods.map((period, index) => (
            <TimelineNode
              key={period.id}
              period={period}
              index={index}
              isActive={activePeriod === period.id}
              onClick={() => setActivePeriod(activePeriod === period.id ? null : period.id)}
            />
          ))}
        </div>
      </div>

      <motion.div
        className="mt-8 p-4 rounded-xl bg-black/30 backdrop-blur-sm border border-white/10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <h3 className="text-white font-bold mb-3">地质年代图例</h3>
        <div className="flex flex-wrap gap-3">
          {[
            { era: '太古代', color: 'bg-purple-600', desc: '生命起源' },
            { era: '元古代', color: 'bg-blue-600', desc: '多细胞生命' },
            { era: '古生代', color: 'bg-green-600', desc: '生命登陆' },
            { era: '中生代', color: 'bg-orange-600', desc: '恐龙时代' },
            { era: '新生代', color: 'bg-red-600', desc: '哺乳动物' },
          ].map(item => (
            <div key={item.era} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${item.color}`} />
              <span className="text-white/70 text-sm">
                {item.era} - {item.desc}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
