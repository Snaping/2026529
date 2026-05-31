import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Layers, Music } from 'lucide-react';

interface ChordNote {
  note: string;
  degree: string;
  color: string;
}

interface ChordInfo {
  name: string;
  symbol: string;
  type: string;
  notes: ChordNote[];
}

interface ChordAnimationProps {
  type: 'triad' | 'seventh' | 'progression' | 'resolution';
  keyName?: string;
}

const getChordNotes = (root: string, type: string, color: string): ChordNote[] => {
  const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const rootIndex = notes.indexOf(root);
  const degrees = ['1', '3', '5', '7'];
  const intervals: Record<string, number[]> = {
    major: [0, 4, 7],
    minor: [0, 3, 7],
    dim: [0, 3, 6],
    aug: [0, 4, 8],
    major7: [0, 4, 7, 11],
    minor7: [0, 3, 7, 10],
    dom7: [0, 4, 7, 10],
    dim7: [0, 3, 6, 9],
  };

  const chordIntervals = intervals[type] || intervals.major;

  return chordIntervals.map((interval, i) => ({
    note: notes[(rootIndex + interval) % 12],
    degree: degrees[i],
    color,
  }));
};

const ChordAnimation = ({ type = 'triad', keyName = 'C' }: ChordAnimationProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [chordIndex, setChordIndex] = useState(0);

  const getChords = useCallback((): ChordInfo[] => {
    const baseColor = '#d4af37';
    const minorColor = '#e94560';
    const dimColor = '#9b59b6';

    switch (type) {
      case 'triad':
        return [
          {
            name: '大三和弦',
            symbol: 'I',
            type: 'major',
            notes: getChordNotes(keyName, 'major', baseColor),
          },
          {
            name: '小三和弦',
            symbol: 'ii',
            type: 'minor',
            notes: getChordNotes('D', 'minor', minorColor),
          },
          {
            name: '小三和弦',
            symbol: 'iii',
            type: 'minor',
            notes: getChordNotes('E', 'minor', minorColor),
          },
        ];
      case 'seventh':
        return [
          {
            name: '大七和弦',
            symbol: 'Imaj7',
            type: 'major7',
            notes: getChordNotes(keyName, 'major7', baseColor),
          },
          {
            name: '小七和弦',
            symbol: 'ii7',
            type: 'minor7',
            notes: getChordNotes('D', 'minor7', minorColor),
          },
          {
            name: '属七和弦',
            symbol: 'V7',
            type: 'dom7',
            notes: getChordNotes('G', 'dom7', '#48dbfb'),
          },
        ];
      case 'progression':
        return [
          {
            name: '主和弦',
            symbol: 'I',
            type: 'major',
            notes: getChordNotes(keyName, 'major', baseColor),
          },
          {
            name: '下属和弦',
            symbol: 'IV',
            type: 'major',
            notes: getChordNotes('F', 'major', '#10ac84'),
          },
          {
            name: '属和弦',
            symbol: 'V',
            type: 'major',
            notes: getChordNotes('G', 'major', '#48dbfb'),
          },
          {
            name: '主和弦',
            symbol: 'I',
            type: 'major',
            notes: getChordNotes(keyName, 'major', baseColor),
          },
        ];
      case 'resolution':
        return [
          {
            name: '属七和弦',
            symbol: 'V7',
            type: 'dom7',
            notes: getChordNotes('G', 'dom7', '#e94560'),
          },
          {
            name: '主和弦',
            symbol: 'I',
            type: 'major',
            notes: getChordNotes(keyName, 'major', baseColor),
          },
        ];
      default:
        return [];
    }
  }, [type, keyName]);

  const chords = getChords();
  const currentChord = chords[chordIndex];

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isPlaying) {
      setActiveIndex(-1);
      interval = setInterval(() => {
        setActiveIndex((prev) => {
          const maxNotes = currentChord?.notes.length || 3;
          if (prev >= maxNotes - 1) {
            if (chordIndex < chords.length - 1) {
              setTimeout(() => {
                setChordIndex((ci) => ci + 1);
                setActiveIndex(-1);
              }, 500);
            } else {
              setIsPlaying(false);
            }
            return prev;
          }
          return prev + 1;
        });
      }, 500);
    }

    return () => clearInterval(interval);
  }, [isPlaying, currentChord, chordIndex, chords.length]);

  const handleReset = () => {
    setIsPlaying(false);
    setActiveIndex(-1);
    setChordIndex(0);
  };

  const handleNextChord = () => {
    setChordIndex((prev) => (prev + 1) % chords.length);
    setActiveIndex(-1);
  };

  const getTypeTitle = () => {
    switch (type) {
      case 'triad':
        return '三和弦构成';
      case 'seventh':
        return '七和弦构成';
      case 'progression':
        return 'I-IV-V-I 和弦进行';
      case 'resolution':
        return 'V7-I 解决进行';
      default:
        return '和弦演示';
    }
  };

  return (
    <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #d4af37, #d4af3780)' }}
          >
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="font-display text-lg font-bold text-white">{getTypeTitle()}</h4>
            <p className="text-white/50 text-sm">
              {chordIndex + 1} / {chords.length}: {currentChord?.name} ({currentChord?.symbol})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-warm-gold/30 text-warm-gold transition-colors"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          <button
            onClick={handleNextChord}
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:bg-white/20 hover:text-white transition-colors"
          >
            <Music className="w-5 h-5" />
          </button>
          <button
            onClick={handleReset}
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:bg-white/20 hover:text-white transition-colors"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="relative h-48 mb-6">
        <div className="absolute inset-0 flex items-center justify-center">
          {currentChord?.notes.map((note, index) => {
            const angle = (index * 90 - 45) * (Math.PI / 180);
            const radius = 60;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;

            return (
              <motion.div
                key={index}
                className="absolute w-16 h-16 rounded-full flex flex-col items-center justify-center"
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: activeIndex >= index ? 1 : 0.3,
                  scale: activeIndex === index ? 1.2 : 1,
                  x,
                  y,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                style={{
                  background:
                    activeIndex >= index
                      ? `linear-gradient(135deg, ${note.color}, ${note.color}80)`
                      : 'linear-gradient(135deg, #ffffff20, #ffffff10)',
                  boxShadow: activeIndex === index ? `0 0 30px ${note.color}60` : 'none',
                  border: `2px solid ${activeIndex >= index ? note.color : '#ffffff30'}`,
                }}
              >
                <AnimatePresence>
                  {activeIndex >= index && (
                    <>
                      <motion.span
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-white font-bold text-lg"
                      >
                        {note.note}
                      </motion.span>
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-white/70 text-xs"
                      >
                        {note.degree}
                      </motion.span>
                    </>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}

          <motion.div
            className="absolute w-20 h-20 rounded-full flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{
              background: 'linear-gradient(135deg, #d4af3720, #d4af3710)',
              border: '2px dashed #d4af3740',
            }}
          >
            <span className="text-white/60 text-xs text-center">
              {currentChord?.symbol}
            </span>
          </motion.div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-1">
        {chords.map((chord, index) => (
          <motion.div
            key={index}
            className="w-3 h-3 rounded-full cursor-pointer transition-colors"
            animate={{
              background: chordIndex === index ? '#d4af37' : '#ffffff30',
              scale: chordIndex === index ? 1.2 : 1,
            }}
            onClick={() => {
              setChordIndex(index);
              setActiveIndex(-1);
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default ChordAnimation;
