import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Circle } from 'lucide-react';

interface CircleAnimationProps {
  type: 'rotation' | 'key-signature' | 'relative-keys';
}

const keysClockwise = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
const keyColors = [
  '#d4af37', '#e94560', '#48dbfb', '#10ac84', '#ff6b6b', '#ff9f43',
  '#ee5a24', '#00d2d3', '#54a0ff', '#5f27cd', '#ff9ff3', '#44bd32',
];

const CircleAnimation = ({ type = 'rotation' }: CircleAnimationProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'clockwise' | 'counterclockwise'>('clockwise');

  const getTypeTitle = () => {
    switch (type) {
      case 'rotation':
        return '五度圈旋转演示';
      case 'key-signature':
        return '调号变化演示';
      case 'relative-keys':
        return '关系大小调演示';
      default:
        return '五度圈原理';
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isPlaying) {
      interval = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % 12);
      }, 800);
    }

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleReset = () => {
    setIsPlaying(false);
    setActiveIndex(0);
  };

  const getSharps = (index: number) => {
    if (index <= 6) return index;
    return 12 - index;
  };

  const getFlats = (index: number) => {
    if (index === 0) return 0;
    if (index <= 6) return 0;
    return index - 6;
  };

  const getRelativeMinor = (index: number) => {
    const minorKeys = ['a', 'e', 'b', 'f#', 'c#', 'g#', 'd#', 'bb', 'f', 'c', 'g', 'd'];
    return minorKeys[index];
  };

  return (
    <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #d4af37, #d4af3780)' }}
          >
            <Circle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="font-display text-lg font-bold text-white">{getTypeTitle()}</h4>
            <p className="text-white/50 text-sm">
              {direction === 'clockwise' ? '顺时针（升号调）' : '逆时针（降号调）'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setDirection(direction === 'clockwise' ? 'counterclockwise' : 'clockwise');
              setActiveIndex(0);
            }}
            className="px-3 py-1.5 rounded-full text-xs bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-colors"
          >
            切换方向
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-warm-gold/30 text-warm-gold transition-colors"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          <button
            onClick={handleReset}
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:bg-white/20 hover:text-white transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative h-72">
        <div className="relative w-56 h-56 mx-auto">
          {keysClockwise.map((key, index) => {
            const angle = (index * 30 - 90) * (Math.PI / 180);
            const radius = 90;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            const isActive = index === activeIndex;
            const color = keyColors[index];

            return (
              <motion.div
                key={index}
                className="absolute left-1/2 top-1/2"
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: isActive ? 1 : 0.6,
                  scale: isActive ? 1.2 : 1,
                  x: x - 20,
                  y: y - 20,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <motion.div
                  className="w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
                  style={{
                    background: isActive
                      ? `linear-gradient(135deg, ${color}, ${color}80)`
                      : 'linear-gradient(135deg, #ffffff20, #ffffff10)',
                    boxShadow: isActive ? `0 0 20px ${color}60` : 'none',
                    border: `2px solid ${isActive ? color : '#ffffff30'}`,
                  }}
                  onClick={() => {
                    setActiveIndex(index);
                  }}
                >
                  <span className="text-white font-bold text-xs">{key}</span>
                </motion.div>
              </motion.div>
            );
          })}

          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, #d4af3720, #d4af3710)',
              border: '2px dashed #d4af3740',
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="text-center"
              >
                <div className="font-display text-xl font-bold" style={{ color: keyColors[activeIndex] }}>
                  {keysClockwise[activeIndex]}
                </div>
                {type === 'key-signature' && (
                  <div className="text-xs text-white/60 mt-1">
                    {getSharps(activeIndex) > 0 ? `${getSharps(activeIndex)}#` : getFlats(activeIndex) > 0 ? `${getFlats(activeIndex)}b` : '无'}
                  </div>
                )}
                {type === 'relative-keys' && (
                  <div className="text-xs text-white/60 mt-1">
                    {getRelativeMinor(activeIndex)}m
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <svg className="absolute inset-0 rounded-full pointer-events-none" style={{ border: '2px dashed #ffffff10' }} />
        </div>
      </div>

      <div className="flex items-center justify-center gap-1">
        {keysClockwise.map((_, index) => (
          <motion.div
            key={index}
            className="w-2 h-2 rounded-full cursor-pointer transition-colors"
            animate={{
              background: activeIndex === index ? '#d4af37' : '#ffffff30',
              scale: activeIndex === index ? 1.3 : 1,
            }}
            onClick={() => {
              setActiveIndex(index);
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default CircleAnimation;
