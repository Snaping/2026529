import { motion } from 'framer-motion';
import { useMusicStore } from '../../store/musicStore';
import StaffNotation from './StaffNotation';
import { getSharpMnemonic, getFlatMnemonic } from '../../utils/musicTheory';
import { TrendingUp, TrendingDown } from 'lucide-react';

const KeySignature = () => {
  const { currentKey } = useMusicStore();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-panel p-6 card-hover"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-warm-gold to-glow-gold flex items-center justify-center">
          {currentKey.sharps > 0 ? (
            <TrendingUp className="w-5 h-5 text-deep-indigo" />
          ) : (
            <TrendingDown className="w-5 h-5 text-deep-indigo" />
          )}
        </div>
        <div>
          <h3 className="font-display text-lg font-bold gold-text">调号</h3>
          <p className="text-xs text-white/50">{currentKey.majorEn}</p>
        </div>
      </div>

      <div className="mb-6">
        <StaffNotation signature={currentKey} />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/60">升号数量</span>
          <span className="text-glow-gold font-bold">{currentKey.sharps}</span>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/60">降号数量</span>
          <span className="text-glow-gold font-bold">{currentKey.flats}</span>
        </div>

        {currentKey.sharps > 0 && (
          <div className="mt-4 p-3 bg-white/5 rounded-xl">
            <p className="text-xs text-white/60 mb-2">升号顺序</p>
            <div className="flex flex-wrap gap-2">
              {currentKey.sharpNotes.map((note, i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.1, duration: 0.3 }}
                  className="px-2 py-1 bg-warm-gold/20 text-warm-gold rounded-lg text-xs font-mono"
                >
                  {note}
                </motion.span>
              ))}
            </div>
            <p className="text-xs text-white/40 mt-2">{getSharpMnemonic(currentKey.sharps)}</p>
          </div>
        )}

        {currentKey.flats > 0 && (
          <div className="mt-4 p-3 bg-white/5 rounded-xl">
            <p className="text-xs text-white/60 mb-2">降号顺序</p>
            <div className="flex flex-wrap gap-2">
              {currentKey.flatNotes.map((note, i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.1, duration: 0.3 }}
                  className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-mono"
                >
                  {note}
                </motion.span>
              ))}
            </div>
            <p className="text-xs text-white/40 mt-2">{getFlatMnemonic(currentKey.flats)}</p>
          </div>
        )}

        <div className="mt-4 p-3 bg-gradient-to-r from-warm-gold/10 to-transparent rounded-xl border-l-2 border-warm-gold">
          <p className="text-xs text-white/70">
            <span className="text-warm-gold font-semibold">记忆口诀：</span>
            {currentKey.sharps > 0
              ? '升号口诀：Father Charles Goes Down And Ends Battle'
              : currentKey.flats > 0
              ? '降号口诀：Battle Ends And Down Goes Charles Father'
              : 'C大调无升降号，是所有调的基础'}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default KeySignature;
