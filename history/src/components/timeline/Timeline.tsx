import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dynasty } from '../../types';
import { formatYear } from '../../hooks/useDynasty';
import DynastyCard from './DynastyCard';

interface TimelineProps {
  dynasties: Dynasty[];
  onSelect: (dynasty: Dynasty) => void;
  activeDynastyId?: string | null;
  isAutoPlaying?: boolean;
}

const Timeline = ({ dynasties, onSelect, activeDynastyId, isAutoPlaying = false }: TimelineProps) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeDynastyId && scrollContainerRef.current && activeCardRef.current) {
      const container = scrollContainerRef.current;
      const activeCard = activeCardRef.current;
      
      const containerRect = container.getBoundingClientRect();
      const cardRect = activeCard.getBoundingClientRect();
      
      const scrollLeft = cardRect.left - containerRect.left - containerRect.width / 2 + cardRect.width / 2;
      
      container.scrollTo({
        left: container.scrollLeft + scrollLeft,
        behavior: 'smooth'
      });
    }
  }, [activeDynastyId]);

  const totalDuration = dynasties.reduce((acc, d) => acc + d.duration, 0);

  const getDynastyPosition = (index: number) => {
    let position = 0;
    for (let i = 0; i < index; i++) {
      position += (dynasties[i].duration / totalDuration) * 100;
    }
    return position;
  };

  const getDynastyWidth = (index: number) => {
    return (dynasties[index].duration / totalDuration) * 100;
  };

  return (
    <div className="w-full">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
        className="relative mb-8 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent rounded-full"
      >
        <div className="absolute -translate-y-1/2 top-1/2 left-0 right-0 h-12 flex items-center">
          {dynasties.map((dynasty, index) => (
          <motion.div
            key={dynasty.id}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{
              duration: 0.8,
              ease: 'easeOut',
              delay: 0.4 + index * 0.1
            }}
            className="h-2"
            style={{
              width: `${getDynastyWidth(index)}%`,
              backgroundColor: dynasty.primaryColor,
              opacity: activeDynastyId === dynasty.id ? 1 : 0.6,
              transition: 'all 0.3s ease',
            }}
          />
        ))}
        </div>
        
        {dynasties.map((dynasty, index) => (
          <motion.div
            key={`dot-${dynasty.id}`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 0.5,
              ease: 'easeOut',
              delay: 0.6 + index * 0.1
            }}
            className="absolute top-1/2 -translate-y-1/2 cursor-pointer group"
            style={{
              left: `${getDynastyPosition(index) + getDynastyWidth(index) / 2}%`,
            }}
          >
            <motion.div
              whileHover={{ scale: 1.3 }}
              className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
                activeDynastyId === dynasty.id
                  ? 'bg-amber-500 border-amber-300 scale-125'
                  : 'bg-white border-amber-500'
              }`}
              style={{
                boxShadow: activeDynastyId === dynasty.id ? '0 0 20px rgba(212, 175, 55, 0.6)' : 'none'
              }}
            />
            <AnimatePresence>
              {(activeDynastyId === dynasty.id || isAutoPlaying) && (
                <motion.div
                  initial={{ scale: 1, opacity: 1 }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: dynasty.primaryColor }}
                />
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        ref={scrollContainerRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="flex gap-6 overflow-x-auto pb-6 px-4 scrollbar-hide"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <div className="flex gap-6 min-w-max">
          {dynasties.map((dynasty, index) => (
            <div
              key={dynasty.id}
              ref={activeDynastyId === dynasty.id ? activeCardRef : null}
            >
              <DynastyCard
                dynasty={dynasty}
                index={index}
                isActive={activeDynastyId === dynasty.id}
                onClick={() => onSelect(dynasty)}
              />
            </div>
          ))}
        </div>
      </motion.div>

      <div className="flex justify-between mt-4 px-8">
        <motion.span
          className="font-display text-amber-800 text-lg"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
        >
          {formatYear(dynasties[0]?.startYear)}
        </motion.span>
        <motion.span
          className="font-display text-amber-800 text-lg"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.8 }}
        >
          {formatYear(dynasties[dynasties.length - 1]?.endYear)}
        </motion.span>
      </div>
    </div>
  );
};

export default Timeline;
