import { motion } from 'framer-motion';
import { useMusicStore } from '../../store/musicStore';
import { Sun, Moon, ArrowRight, Music } from 'lucide-react';
import { getCommonChords } from '../../utils/musicTheory';

const RelativeKeys = () => {
  const { currentKey, rotateToKey } = useMusicStore();

  const commonNotes = currentKey.scale.filter(note => currentKey.minorScale.includes(note));
  const majorOnlyNotes = currentKey.scale.filter(note => !currentKey.minorScale.includes(note));
  const minorOnlyNotes = currentKey.minorScale.filter(note => !currentKey.scale.includes(note));

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-panel p-6 card-hover"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
          <Music className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold gold-text">关系大小调</h3>
          <p className="text-xs text-white/50">Relative Major & Minor</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-4 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 cursor-pointer"
          onClick={() => rotateToKey(currentKey)}
        >
          <div className="flex items-center gap-2 mb-3">
            <Sun className="w-5 h-5 text-amber-400" />
            <span className="text-white/60 text-sm">大调</span>
          </div>
          <h4 className="font-display text-2xl font-bold text-amber-400 mb-1">{currentKey.major}</h4>
          <p className="text-xs text-white/40">{currentKey.majorEn}</p>
        </motion.div>

        <div className="relative flex items-center justify-center">
          <motion.div
            animate={{ x: [0, 5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -left-4 z-10"
          >
            <ArrowRight className="w-6 h-6 text-warm-gold" />
          </motion.div>
          <motion.div
            animate={{ x: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -right-4 z-10 rotate-180"
          >
            <ArrowRight className="w-6 h-6 text-warm-gold" />
          </motion.div>
          <div className="w-px h-16 bg-gradient-to-b from-transparent via-warm-gold/50 to-transparent" />
        </div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          className="p-4 rounded-xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 border border-blue-500/30 cursor-pointer col-start-2"
          onClick={() => rotateToKey(currentKey)}
        >
          <div className="flex items-center gap-2 mb-3">
            <Moon className="w-5 h-5 text-blue-400" />
            <span className="text-white/60 text-sm">小调</span>
          </div>
          <h4 className="font-display text-2xl font-bold text-blue-400 mb-1">{currentKey.minor}</h4>
          <p className="text-xs text-white/40">{currentKey.minorEn}</p>
        </motion.div>
      </div>

      <div className="space-y-4">
        <div className="p-3 bg-white/5 rounded-xl">
          <p className="text-xs text-white/60 mb-2">共同音符（调号相同）</p>
          <div className="flex flex-wrap gap-2">
            {commonNotes.map((note, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                className="px-3 py-1 bg-gradient-to-r from-warm-gold/30 to-glow-gold/30 text-warm-gold rounded-full text-sm font-mono border border-warm-gold/30"
              >
                {note}
              </motion.span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-white/5 rounded-xl">
            <p className="text-xs text-amber-400 mb-2">大调音阶</p>
            <div className="flex flex-wrap gap-1">
              {currentKey.scale.map((note, i) => (
                <span
                  key={i}
                  className={`px-2 py-1 rounded text-xs font-mono ${
                    majorOnlyNotes.includes(note)
                      ? 'bg-amber-500/30 text-amber-300'
                      : 'bg-white/10 text-white/60'
                  }`}
                >
                  {note}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3 bg-white/5 rounded-xl">
            <p className="text-xs text-blue-400 mb-2">小调音阶</p>
            <div className="flex flex-wrap gap-1">
              {currentKey.minorScale.map((note, i) => (
                <span
                  key={i}
                  className={`px-2 py-1 rounded text-xs font-mono ${
                    minorOnlyNotes.includes(note)
                      ? 'bg-blue-500/30 text-blue-300'
                      : 'bg-white/10 text-white/60'
                  }`}
                >
                  {note}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="p-3 bg-gradient-to-r from-warm-gold/10 to-transparent rounded-xl border-l-2 border-warm-gold">
          <p className="text-xs text-white/70 leading-relaxed">
            <span className="text-warm-gold font-semibold">关系大小调原理：</span>
            {currentKey.major}和{currentKey.minor}共享相同的调号（{currentKey.sharps > 0 ? `${currentKey.sharps}个升号` : currentKey.flats > 0 ? `${currentKey.flats}个降号` : '无升降号'}）。
            小调的主音从大调的第六级音开始，因此它们使用相同的音符集合，但主音不同，音乐色彩迥异。
          </p>
        </div>

        <div className="p-3 bg-white/5 rounded-xl">
          <p className="text-xs text-white/60 mb-2">常用和弦</p>
          <div className="grid grid-cols-2 gap-2">
            {getCommonChords(currentKey).map((chord, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                className="px-3 py-2 bg-white/10 rounded-lg text-sm font-mono text-white/80 hover:bg-warm-gold/20 hover:text-warm-gold transition-colors cursor-pointer"
              >
                {chord}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default RelativeKeys;
