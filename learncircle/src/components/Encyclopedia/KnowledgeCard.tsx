import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, Music, Layers, Clock, ChevronRight, Sparkles } from 'lucide-react';
import { KnowledgePoint } from '../../types';
import { categories } from '../../data/knowledgePoints';
import { getDifficultyLabel, getDifficultyColor } from '../../utils/storage';
import { useMusicStore } from '../../store/musicStore';
import { getKeyById } from '../../utils/musicTheory';
import ScaleAnimation from '../Animations/ScaleAnimation';
import ChordAnimation from '../Animations/ChordAnimation';
import CircleAnimation from '../Animations/CircleAnimation';

interface KnowledgeCardProps {
  point: KnowledgePoint;
}

const iconMap = {
  theory: BookOpen,
  scale: Music,
  chord: Layers,
  history: Clock,
};

const KnowledgeCard = ({ point }: KnowledgeCardProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const { rotateToKey } = useMusicStore();
  const category = categories.find(c => c.id === point.category);
  const Icon = iconMap[point.category];

  const handleKeyClick = (keyId: string) => {
    const key = getKeyById(keyId);
    if (key) {
      rotateToKey(key);
      setIsOpen(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        whileHover={{ y: -4, scale: 1.02 }}
        className="glass-panel p-5 cursor-pointer card-hover"
        onClick={() => setIsOpen(true)}
      >
        <div className="flex items-start justify-between mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${category?.color}80, ${category?.color}40)` }}
          >
            <Icon className="w-5 h-5" style={{ color: category?.color }} />
          </div>
          <span
            className="px-2 py-1 rounded-full text-xs font-medium"
            style={{
              background: `${getDifficultyColor(point.difficulty)}20`,
              color: getDifficultyColor(point.difficulty),
            }}
          >
            {getDifficultyLabel(point.difficulty)}
          </span>
        </div>

        <h3 className="font-display text-lg font-bold text-white mb-2">{point.title}</h3>
        <p className="text-white/60 text-sm line-clamp-2 mb-4">{point.content}</p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-white/40">
            <span className="px-2 py-1 rounded bg-white/10">{category?.name}</span>
            {point.relatedKeys.length > 0 && (
              <span className="px-2 py-1 rounded bg-white/10">{point.relatedKeys.length} 个相关调式</span>
            )}
          </div>
          <ChevronRight className="w-5 h-5 text-warm-gold" />
        </div>
      </motion.div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="w-full max-w-2xl max-h-[80vh] overflow-y-auto glass-panel p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{ background: `linear-gradient(135deg, ${category?.color}, ${category?.color}80)` }}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">{point.title}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-white/50 text-sm">{category?.name}</span>
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{
                          background: `${getDifficultyColor(point.difficulty)}20`,
                          color: getDifficultyColor(point.difficulty),
                        }}
                      >
                        {getDifficultyLabel(point.difficulty)}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              <div className="space-y-6">
                {point.animation && (
                  <div>
                    <h3 className="text-warm-gold font-semibold mb-3 flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      动画演示
                    </h3>
                    {point.animation.type === 'scale' && (
                      <ScaleAnimation
                        scaleType={point.animation.subType as any}
                        keyName={point.animation.keyName || 'C'}
                      />
                    )}
                    {point.animation.type === 'chord' && (
                      <ChordAnimation
                        type={point.animation.subType as any}
                        keyName={point.animation.keyName || 'C'}
                      />
                    )}
                    {point.animation.type === 'circle' && (
                      <CircleAnimation
                        type={point.animation.subType as any}
                      />
                    )}
                  </div>
                )}

                <div>
                  <h3 className="text-warm-gold font-semibold mb-2">详细说明</h3>
                  <p className="text-white/80 leading-relaxed">{point.content}</p>
                </div>

                <div>
                  <h3 className="text-warm-gold font-semibold mb-3">示例</h3>
                  <div className="space-y-2">
                    {point.examples.map((example, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="p-3 bg-white/5 rounded-xl border-l-2 border-warm-gold/50"
                      >
                        <p className="text-white/70 text-sm">{example}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {point.relatedKeys.length > 0 && (
                  <div>
                    <h3 className="text-warm-gold font-semibold mb-3">相关调式</h3>
                    <p className="text-white/50 text-sm mb-2">点击跳转到对应调式</p>
                    <div className="flex flex-wrap gap-2">
                      {point.relatedKeys.map((keyId) => {
                        const key = getKeyById(keyId);
                        if (!key) return null;
                        return (
                          <motion.button
                            key={keyId}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleKeyClick(keyId)}
                            className="px-4 py-2 rounded-full text-sm font-medium transition-colors"
                            style={{
                              background: `${key.color}30`,
                              color: key.color,
                              border: `1px solid ${key.color}50`,
                            }}
                          >
                            {key.major}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-full btn-gold"
                >
                  关闭
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default KnowledgeCard;
