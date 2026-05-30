import { motion } from 'framer-motion';
import { Home, ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  showBackButton?: boolean;
  onBack?: () => void;
  showNavControls?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  isAutoPlaying?: boolean;
  onToggleAutoPlay?: () => void;
  onReset?: () => void;
  title?: string;
}

const Header = ({
  showBackButton = false,
  onBack,
  showNavControls = false,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
  isAutoPlaying = false,
  onToggleAutoPlay,
  onReset,
  title = '华夏五千年',
}: HeaderProps) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/');
    }
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-b from-amber-50/95 to-transparent backdrop-blur-sm"
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showBackButton && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleBack}
              className="p-2 rounded-full bg-amber-100/80 hover:bg-amber-200/80 transition-colors border border-amber-300/50"
            >
              <Home className="w-5 h-5 text-amber-800" />
            </motion.button>
          )}
          <motion.h1
            className="font-display text-3xl md:text-4xl text-amber-900 tracking-wider"
            style={{ textShadow: '2px 2px 4px rgba(212, 175, 55, 0.3)' }}
          >
            {title}
          </motion.h1>
        </div>

        {showNavControls && (
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onReset}
              className="p-2 rounded-full bg-amber-100/80 hover:bg-amber-200/80 transition-colors border border-amber-300/50"
              title="重置"
            >
              <RotateCcw className="w-5 h-5 text-amber-800" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onPrev}
              disabled={!hasPrev}
              className={`p-2 rounded-full transition-colors border ${
                hasPrev
                  ? 'bg-amber-100/80 hover:bg-amber-200/80 border-amber-300/50'
                  : 'bg-gray-100/50 border-gray-300/30 cursor-not-allowed'
              }`}
              title="上一个朝代"
            >
              <ChevronLeft className={`w-5 h-5 ${hasPrev ? 'text-amber-800' : 'text-gray-400'}`} />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onToggleAutoPlay}
              className={`p-3 rounded-full transition-all border ${
                isAutoPlaying
                  ? 'bg-amber-500 hover:bg-amber-600 border-amber-600 text-white'
                  : 'bg-amber-100/80 hover:bg-amber-200/80 border-amber-300/50 text-amber-800'
              }`}
              title={isAutoPlaying ? '暂停自动播放' : '开始自动播放'}
            >
              {isAutoPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5" />
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onNext}
              disabled={!hasNext}
              className={`p-2 rounded-full transition-colors border ${
                hasNext
                  ? 'bg-amber-100/80 hover:bg-amber-200/80 border-amber-300/50'
                  : 'bg-gray-100/50 border-gray-300/30 cursor-not-allowed'
              }`}
              title="下一个朝代"
            >
              <ChevronRight className={`w-5 h-5 ${hasNext ? 'text-amber-800' : 'text-gray-400'}`} />
            </motion.button>
          </div>
        )}
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"
      />
    </motion.header>
  );
};

export default Header;
