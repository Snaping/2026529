import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Dynasty } from '../../types';
import { formatYear } from '../../hooks/useDynasty';

interface DynastyCardProps {
  dynasty: Dynasty;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

const DynastyCard = ({ dynasty, index, isActive, onClick }: DynastyCardProps) => {
  const navigate = useNavigate();

  const handleViewDetail = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/dynasty/${dynasty.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut', delay: 0.5 + index * 0.1 }}
      whileHover={{ scale: 1.05, y: -8 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative cursor-pointer w-64 rounded-2xl overflow-hidden transition-all duration-500 ${
        isActive ? 'z-10' : ''
      }`}
      style={{
        boxShadow: isActive
          ? `0 20px 60px ${dynasty.primaryColor}40`
          : '0 10px 30px rgba(0, 0, 0, 0.15)',
      }}
    >
      <div
        className="relative h-32 rounded-t-2xl overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${dynasty.primaryColor} 0%, ${dynasty.secondaryColor} 100%)`,
        }}
      >
        <div className="absolute inset-0 opacity-20">
          <svg className="w-full h-full">
            <pattern id={`pattern-${dynasty.id}`} patternUnits="userSpaceOnUse" width="40" height="40">
              <circle cx="20" cy="20" r="1" fill="white" opacity="0.3" />
            </pattern>
            <rect width="100%" height="100%" fill={`url(#pattern-${dynasty.id})`} />
          </svg>
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{
            rotate: isActive ? [0, -5, 5, -5, 0] : 0,
          }}
          transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
            className="text-6xl"
          >
            {dynasty.id === 'xia' && '🏛️'}
            {dynasty.id === 'shang' && '📜'}
            {dynasty.id === 'zhou' && '⚔️'}
            {dynasty.id === 'qin' && '🏰'}
            {dynasty.id === 'han' && '🐉'}
            {dynasty.id === 'tang' && '👑'}
            {dynasty.id === 'song' && '🎨'}
            {dynasty.id === 'ming' && '⛵'}
            {dynasty.id === 'qing' && '🏯'}
          </motion.div>
        </div>

        <div className="absolute top-3 right-3">
          <motion.span
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7 + index * 0.1 }}
            className="px-3 py-1 rounded-full text-xs font-bold text-white"
            style={{ backgroundColor: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(4px)' }}
          >
            {dynasty.duration}年
          </motion.span>
        </div>

        {isActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 border-4 rounded-t-2xl"
            style={{ borderColor: '#D4AF37' }}
          />
        )}
      </div>

      <div className="p-4 bg-gradient-to-b from-amber-50 to-white">
        <motion.h3
          className="font-display text-2xl mb-2"
          style={{ color: dynasty.primaryColor }}
        >
          {dynasty.name}
        </motion.h3>

        <div className="space-y-1 text-sm text-amber-800">
          <div className="flex items-center gap-2">
            <span className="text-amber-600">📅</span>
            <span>{formatYear(dynasty.startYear)} - {formatYear(dynasty.endYear)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-amber-600">🏛️</span>
            <span className="truncate">{dynasty.capital}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-amber-600">👤</span>
            <span>{dynasty.founder}</span>
          </div>
        </div>

        <motion.button
          onClick={handleViewDetail}
          className="mt-4 w-full text-center py-2 rounded-lg text-sm font-display cursor-pointer"
          whileHover={{ x: 5, backgroundColor: `${dynasty.primaryColor}10` }}
          whileTap={{ scale: 0.98 }}
          style={{ color: dynasty.primaryColor }}
        >
          点击查看详情 →
        </motion.button>
      </div>

      <div
        className="absolute -bottom-1 left-4 right-4 h-1 rounded-full"
        style={{
          background: `linear-gradient(to right, ${dynasty.primaryColor}, ${dynasty.secondaryColor})`,
          opacity: isActive ? 1 : 0,
          transition: 'opacity 0.3s ease',
        }}
      />
    </motion.div>
  );
};

export default DynastyCard;
