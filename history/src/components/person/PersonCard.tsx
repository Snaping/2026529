import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Person } from '../../types';
import { formatYear } from '../../hooks/useDynasty';
import { Award, BookOpen } from 'lucide-react';

interface PersonCardProps {
  person: Person;
  index: number;
  primaryColor: string;
}

const PersonCard = ({ person, index, primaryColor }: PersonCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
      className="perspective-1000"
      style={{ perspective: '1000px' }}
    >
      <motion.div
        className="relative w-64 h-80 cursor-pointer"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
        onClick={() => setIsFlipped(!isFlipped)}
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div
            className="h-full flex flex-col items-center justify-center p-6 rounded-2xl border-2"
            style={{
              background: `linear-gradient(135deg, #fff 0%, #fef3c7 100%)`,
              borderColor: primaryColor + '40',
            }}
          >
            <motion.div
              className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mb-4"
              style={{ backgroundColor: primaryColor + '20' }}
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              {person.avatar}
            </motion.div>

            <h3
              className="font-display text-2xl mb-2"
              style={{ color: primaryColor }}
            >
              {person.name}
            </h3>

            <p className="text-amber-700 text-center text-sm mb-2">
              {person.title}
            </p>

            {person.birthYear && person.deathYear && (
              <p className="text-amber-600 text-xs">
                {formatYear(person.birthYear)} - {formatYear(person.deathYear)}
              </p>
            )}

            <div className="mt-4 flex items-center gap-2 text-amber-500 text-xs">
              <span className="animate-bounce">点击翻转查看详情</span>
            </div>
          </div>

          <div
            className="absolute top-0 left-0 w-full h-1"
            style={{ backgroundColor: primaryColor }}
          />
          <div
            className="absolute bottom-0 left-0 w-full h-1"
            style={{ backgroundColor: primaryColor }}
          />
        </div>

        <div
          className="absolute inset-0 backface-hidden rounded-2xl overflow-hidden"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div
            className="h-full p-6 rounded-2xl border-2 flex flex-col"
            style={{
              background: `linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)`,
              borderColor: primaryColor + '40',
            }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
                style={{ backgroundColor: primaryColor + '20' }}
              >
                {person.avatar}
              </div>
              <div>
                <h4 className="font-display text-xl" style={{ color: primaryColor }}>
                  {person.name}
                </h4>
                <p className="text-amber-600 text-xs">{person.title}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-4 h-4" style={{ color: primaryColor }} />
                  <span className="font-display text-sm" style={{ color: primaryColor }}>
                    人物简介
                  </span>
                </div>
                <p className="text-amber-800 text-sm leading-relaxed">
                  {person.description}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                <Award className="w-4 h-4" style={{ color: primaryColor }} />
                <span className="font-display text-sm" style={{ color: primaryColor }}>
                  主要成就
                </span>
              </div>
              <p className="text-amber-800 text-sm leading-relaxed">
                {person.achievement}
              </p>
            </div>
            </div>

            <div className="mt-4 text-center text-amber-500 text-xs">
              点击翻转返回
            </div>
          </div>

          <div
            className="absolute top-0 left-0 w-full h-1"
            style={{ backgroundColor: primaryColor }}
          />
          <div
            className="absolute bottom-0 left-0 w-full h-1"
            style={{ backgroundColor: primaryColor }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PersonCard;
