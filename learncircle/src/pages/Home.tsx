import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMusicStore } from '../store/musicStore';
import CircleOfFifths from '../components/CircleOfFifths/CircleOfFifths';
import KeySignature from '../components/KeySignature/KeySignature';
import RelativeKeys from '../components/RelativeKeys/RelativeKeys';
import { Eye, Sun, Moon } from 'lucide-react';
import { ViewMode } from '../types';
import { keySignatures } from '../data/keySignatures';

const Home = () => {
  const { currentKey, viewMode, setViewMode, startLearningRecord, endLearningRecord, rotateToKey } = useMusicStore();

  useEffect(() => {
    startLearningRecord(currentKey.id, currentKey.major);
    return () => {
      endLearningRecord();
    };
  }, []);

  const viewModes: { id: ViewMode; label: string; icon: typeof Eye }[] = [
    { id: 'major', label: '大调', icon: Sun },
    { id: 'minor', label: '小调', icon: Moon },
    { id: 'both', label: '全部', icon: Eye },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-12 px-4"
    >
      <div className="container mx-auto">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-center mb-8"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">
            <span className="gold-text">五度圈</span>
            <span className="text-white/80"> 交互式学习</span>
          </h1>
          <p className="text-white/50 max-w-2xl mx-auto">
            拖拽旋转圆盘或点击节点探索不同调式，直观理解调号、关系大小调及音乐理论
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex justify-center gap-2 mb-8"
        >
          {viewModes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setViewMode(mode.id)}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                viewMode === mode.id
                  ? 'bg-gradient-to-r from-warm-gold to-glow-gold text-deep-indigo shadow-lg shadow-warm-gold/30'
                  : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
              }`}
            >
              <mode.icon className="w-4 h-4" />
              {mode.label}
            </button>
          ))}
        </motion.div>

        <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-6 items-start">
          <motion.div
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-6"
          >
            <RelativeKeys />
          </motion.div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex justify-center"
          >
            <CircleOfFifths />
          </motion.div>

          <motion.div
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="space-y-6"
          >
            <KeySignature />
          </motion.div>
        </div>

        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-12 glass-panel p-6"
        >
          <h3 className="font-display text-xl font-bold gold-text mb-4">快速选择调式</h3>
          <div className="flex flex-wrap gap-3 justify-center">
            {keySignatures.map((key, index) => (
              <motion.button
                key={key.id}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => rotateToKey(key)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  currentKey.id === key.id
                    ? 'bg-gradient-to-r from-warm-gold to-glow-gold text-deep-indigo'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
                style={{
                  borderLeft: currentKey.id === key.id ? 'none' : `3px solid ${key.color}50`,
                }}
              >
                {key.major}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Home;
