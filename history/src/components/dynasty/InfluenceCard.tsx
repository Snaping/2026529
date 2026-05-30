import { motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';

interface InfluenceCardProps {
  influence: string;
  primaryColor: string;
}

const InfluenceCard = ({ influence, primaryColor }: InfluenceCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.5 }}
      className="relative"
    >
      <div
        className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-2xl p-8 border-2"
        style={{ borderColor: primaryColor + '40' }}
      >
        <div className="flex items-center gap-4 mb-6">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}aa 100%)`,
              boxShadow: `0 8px 30px ${primaryColor}40`,
            }}
          >
            <Lightbulb className="w-8 h-8 text-white" />
          </div>
          <div>
            <h3 className="font-display text-3xl" style={{ color: primaryColor }}>
              对后世影响
            </h3>
            <div className="h-1 w-24 rounded-full mt-2" style={{ backgroundColor: primaryColor + '40' }} />
          </div>
        </div>

        <motion.p
          className="text-amber-900 leading-relaxed text-lg"
          style={{ textIndent: '2em' }}
        >
          {influence}
        </motion.p>

        <div className="mt-6 flex justify-end">
          <div className="seal-stamp font-display text-xl">
          史
          </div>
        </div>
      </div>

        <div
          className="absolute -top-3 -right-3 w-16 h-16 rounded-full opacity-20"
          style={{ backgroundColor: primaryColor }}
        />
        <div
          className="absolute -bottom-3 -left-3 w-12 h-12 rounded-full opacity-10"
          style={{ backgroundColor: primaryColor }}
        />
    </motion.div>
  );
};

export default InfluenceCard;
