import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, BookOpen, Music, Calculator, Lightbulb } from 'lucide-react';

interface TheorySectionProps {
  title: string;
  icon: 'book' | 'music' | 'calculator' | 'lightbulb';
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const iconMap = {
  book: BookOpen,
  music: Music,
  calculator: Calculator,
  lightbulb: Lightbulb,
};

const colorMap = {
  book: 'from-warm-gold to-glow-gold',
  music: 'from-purple-500 to-pink-500',
  calculator: 'from-blue-500 to-cyan-500',
  lightbulb: 'from-amber-500 to-orange-500',
};

const TheorySection = ({ title, icon, children, defaultOpen = false }: TheorySectionProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const Icon = iconMap[icon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-panel overflow-hidden mb-4"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-5 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorMap[icon]} flex items-center justify-center`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <h3 className="font-display text-xl font-bold text-white">{title}</h3>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
        >
          <ChevronDown className="w-5 h-5 text-white/60" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-white/10 pt-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TheorySection;
