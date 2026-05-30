import { motion } from 'framer-motion';
import { Dynasty } from '../../types';
import { formatYear } from '../../hooks/useDynasty';
import { MapPin, Clock, Crown, Globe } from 'lucide-react';

interface DynastyInfoProps {
  dynasty: Dynasty;
}

const DynastyInfo = ({ dynasty }: DynastyInfoProps) => {
  const infoItems = [
    {
      icon: Clock,
      label: '持续时间',
      value: `${dynasty.duration}年`,
      subValue: `${formatYear(dynasty.startYear)} - ${formatYear(dynasty.endYear)}`,
    },
    {
      icon: Crown,
      label: '开国君主',
      value: dynasty.founder,
    },
    {
      icon: MapPin,
      label: '都城',
      value: dynasty.capital,
    },
    {
      icon: Globe,
      label: '疆域范围',
      value: dynasty.territory,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
      {infoItems.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
          className="bg-white/60 backdrop-blur-sm rounded-xl p-5 border-2 transition-all hover:scale-[1.02] hover:shadow-lg"
          style={{
            borderColor: dynasty.primaryColor + '30',
            boxShadow: `0 4px 20px ${dynasty.primaryColor}15`,
          }}
        >
          <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: dynasty.primaryColor + '20' }}
          >
            <item.icon className="w-6 h-6" style={{ color: dynasty.primaryColor }} />
          </div>
          <div className="flex-1">
            <p className="text-amber-600 text-sm mb-1">{item.label}</p>
            <h4 className="font-display text-xl" style={{ color: dynasty.primaryColor }}>
              {item.value}
            </h4>
            {item.subValue && (
              <p className="text-amber-700 text-sm mt-1">{item.subValue}</p>
            )}
          </div>
        </div>
      </motion.div>
    ))}
    </div>
  );
};

export default DynastyInfo;
