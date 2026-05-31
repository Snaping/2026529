import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Music } from 'lucide-react';

interface NoteInfo {
  note: string;
  interval: string;
  isWhole: boolean;
  color: string;
}

interface ScaleAnimationProps {
  scaleType: 'major' | 'natural-minor' | 'harmonic-minor' | 'melodic-minor';
  keyName?: string;
}

const majorScalePattern = [true, true, false, true, true, true, false];
const naturalMinorPattern = [true, false, true, true, false, true, true];
const harmonicMinorPattern = [true, false, true, true, false, false, true];
const melodicMinorPattern = [true, false, true, true, true, true, false];

const noteNames = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const intervalNames = ['1', '2', '3', '4', '5', '6', '7'];

const scaleInfo = {
  major: {
    title: '大调音阶',
    pattern: majorScalePattern,
    intervals: ['全', '全', '半', '全', '全', '全', '半'],
    color: '#d4af37',
  },
  'natural-minor': {
    title: '自然小调音阶',
    pattern: naturalMinorPattern,
    intervals: ['全', '半', '全', '全', '半', '全', '全'],
    color: '#e94560',
  },
  'harmonic-minor': {
    title: '和声小调音阶',
    pattern: harmonicMinorPattern,
    intervals: ['全', '半', '全', '全', '半', '半', '全'],
    color: '#48dbfb',
  },
  'melodic-minor': {
    title: '旋律小调音阶',
    pattern: melodicMinorPattern,
    intervals: ['全', '半', '全', '全', '全', '全', '半'],
    color: '#10ac84',
  },
};

const ScaleAnimation = ({ scaleType = 'major', keyName = 'C' }: ScaleAnimationProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [showIntervals, setShowIntervals] = useState(true);

  const info = scaleInfo[scaleType];

  const getNotes = useCallback((): NoteInfo[] => {
    const startIndex = noteNames.indexOf(keyName.charAt(0).toUpperCase());
    const notes: NoteInfo[] = [];

    for (let i = 0; i < 7; i++) {
      const noteIndex = (startIndex + i) % 7;
      let note = noteNames[noteIndex];

      if (keyName.includes('#')) {
        if (i === 0) note = keyName;
      } else if (keyName.includes('b')) {
        if (i === 0) note = keyName;
      }

      notes.push({
        note,
        interval: intervalNames[i],
        isWhole: info.pattern[i],
        color: info.color,
      });
    }

    return notes;
  }, [scaleType, keyName, info.pattern, info.color]);

  const notes = getNotes();

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isPlaying) {
      setActiveIndex(-1);
      interval = setInterval(() => {
        setActiveIndex((prev) => {
          if (prev >= 6) {
            setIsPlaying(false);
            return -1;
          }
          return prev + 1;
        });
      }, 600);
    }

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleReset = () => {
    setIsPlaying(false);
    setActiveIndex(-1);
  };

  return (
    <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${info.color}, ${info.color}80)` }}
          >
            <Music className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="font-display text-lg font-bold text-white">{info.title}</h4>
            <p className="text-white/50 text-sm">{keyName} 调</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-colors"
            style={{ background: isPlaying ? '#d4af3730' : `${info.color}30`, color: isPlaying ? '#d4af37' : info.color }}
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

      <div className="relative mb-6">
        <div className="flex items-end justify-center gap-1 h-40">
          {notes.map((note, index) => (
            <motion.div
              key={index}
              className="relative flex flex-col items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{
                opacity: activeIndex >= index ? 1 : 0.4,
                y: 0,
              }}
              transition={{ delay: index * 0.1 }}
            >
              <motion.div
                className="w-12 rounded-t-lg flex items-center justify-center"
                style={{
                  height: 60 + index * 12,
                  background:
                    activeIndex === index
                      ? `linear-gradient(to top, ${note.color}, ${note.color}80)`
                      : activeIndex > index
                      ? `linear-gradient(to top, ${note.color}80, ${note.color}40)`
                      : 'linear-gradient(to top, #ffffff20, #ffffff10)',
                  boxShadow: activeIndex === index ? `0 0 20px ${note.color}60` : 'none',
                }}
                animate={{
                  scale: activeIndex === index ? 1.1 : 1,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                <AnimatePresence>
                  {activeIndex === index && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      className="text-white font-bold text-lg"
                    >
                      {note.interval}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>

              <motion.div
                className="w-12 h-8 rounded-b-lg flex items-center justify-center"
                style={{
                  background: activeIndex >= index ? `${note.color}30` : '#ffffff10',
                  borderTop: `2px solid ${activeIndex >= index ? note.color : '#ffffff30'}`,
                }}
              >
                <span className="text-white font-semibold text-sm">{note.note}</span>
              </motion.div>

              {showIntervals && index < 6 && (
                <motion.div
                  className="absolute -right-2 top-1/2 -translate-y-1/2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{
                    opacity: activeIndex > index ? 1 : 0.3,
                    x: 0,
                  }}
                >
                  <div
                    className="text-xs font-medium px-1.5 py-0.5 rounded"
                    style={{
                      background: note.isWhole ? '#d4af3730' : '#e9456030',
                      color: note.isWhole ? '#d4af37' : '#e94560',
                    }}
                  >
                    {note.isWhole ? '全' : '半'}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-white/60 text-sm">音程关系</span>
          <button
            onClick={() => setShowIntervals(!showIntervals)}
            className="text-xs text-warm-gold hover:text-glow-gold transition-colors"
          >
            {showIntervals ? '隐藏' : '显示'}音程
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 flex-wrap">
          {info.intervals.map((interval, index) => (
            <motion.div
              key={index}
              className="flex items-center gap-1"
              animate={{
                opacity: activeIndex === index ? 1 : 0.5,
              }}
            >
              <span
                className="px-2 py-1 rounded text-xs font-medium"
                style={{
                  background: interval === '全' ? '#d4af3730' : '#e9456030',
                  color: interval === '全' ? '#d4af37' : '#e94560',
                }}
              >
                {notes[index]?.note}
              </span>
              {index < 6 && (
                <span
                  className="text-xs px-1.5 py-0.5 rounded"
                  style={{
                    background: interval === '全' ? '#d4af3720' : '#e9456020',
                    color: interval === '全' ? '#d4af37' : '#e94560',
                  }}
                >
                  {interval}
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ScaleAnimation;
