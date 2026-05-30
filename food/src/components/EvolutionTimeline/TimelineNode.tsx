
import { motion } from 'framer-motion';
import { EvolutionPeriod } from '../../types';

interface TimelineNodeProps {
  period: EvolutionPeriod;
  index: number;
  isActive: boolean;
  onClick: () => void;
}

const eraColors: Record<string, string> = {
  '太古代': 'from-purple-600 to-purple-800',
  '元古代': 'from-blue-600 to-blue-800',
  '古生代': 'from-green-600 to-green-800',
  '中生代': 'from-orange-600 to-orange-800',
  '新生代': 'from-red-600 to-red-800',
};

export const TimelineNode = ({ period, index, isActive, onClick }: TimelineNodeProps) => {
  const colorClass = eraColors[period.era] || 'from-gray-600 to-gray-800';

  return (
    <motion.div
      className="relative cursor-pointer"
      initial={{ opacity: 0, x: -20 }}
      animate={{ 
        opacity: 1, 
        x: 0,
        scale: isActive ? 1.02 : 1,
      }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
    >
      <div className="flex items-start gap-4">
        <div className="flex flex-col items-center">
          <motion.div
            className={`w-4 h-4 rounded-full bg-gradient-to-br ${colorClass} border-2 border-white/30 z-10`}
            animate={{
              boxShadow: isActive 
                ? '0 0 20px rgba(255,255,255,0.5)' 
                : '0 0 0px rgba(255,255,255,0)',
            }}
          />
          <div className="w-0.5 h-full bg-gradient-to-b from-white/20 to-transparent mt-1" />
        </div>

        <motion.div
          className={`flex-1 p-4 rounded-xl border transition-all duration-300 ${
            isActive 
              ? `bg-gradient-to-br ${colorClass} border-white/30 shadow-lg` 
              : 'bg-black/20 border-white/10 hover:bg-black/30'
          }`}
          whileHover={{ scale: 1.01 }}
        >
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="text-white font-bold text-lg">{period.periodName}</h3>
              <span className={`text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${colorClass} text-white/80`}>
                {period.era}
              </span>
            </div>
            <span className="text-white/60 text-sm font-mono">{period.timeRange}</span>
          </div>

          <p className="text-white/70 text-sm mb-3">{period.description}</p>

          {isActive && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-3 overflow-hidden"
            >
              <div>
                <h4 className="text-white/90 text-sm font-semibold mb-1">关键事件：</h4>
                <div className="flex flex-wrap gap-2">
                  {period.keyEvents.map((event, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="bg-white/10 px-2 py-1 rounded text-xs text-white/80"
                    >
                      {event}
                    </motion.span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-white/90 text-sm font-semibold mb-1">食物链：</h4>
                {period.foodChain.map((chain, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="bg-white/5 rounded px-3 py-2 text-sm text-yellow-300 font-mono"
                  >
                    {chain}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {!isActive && (
            <div className="text-white/40 text-xs">点击查看详情 →</div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};
