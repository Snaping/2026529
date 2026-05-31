import { motion } from 'framer-motion';
import { Clock, BookOpen, Trophy, TrendingUp } from 'lucide-react';
import { useMusicStore } from '../../store/musicStore';
import { formatDuration } from '../../utils/storage';
import { keySignatures } from '../../data/keySignatures';

const ProgressStats = () => {
  const { learningHistory } = useMusicStore();

  const totalKeys = keySignatures.length;
  const learnedKeys = learningHistory.totalKeysLearned;
  const progressPercent = Math.round((learnedKeys / totalKeys) * 100);

  const topRecords = [...learningHistory.records]
    .sort((a, b) => b.mastery - a.mastery)
    .slice(0, 5);

  const stats = [
    {
      icon: Clock,
      label: '总学习时长',
      value: formatDuration(learningHistory.totalVisitTime),
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: BookOpen,
      label: '已学习调式',
      value: `${learnedKeys} / ${totalKeys}`,
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: Trophy,
      label: '完成进度',
      value: `${progressPercent}%`,
      color: 'from-warm-gold to-glow-gold',
    },
    {
      icon: TrendingUp,
      label: '学习记录',
      value: `${learningHistory.records.length} 条`,
      color: 'from-green-500 to-emerald-500',
    },
  ];

  const circumference = 2 * Math.PI * 80;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold gold-text">学习进度</h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            className="glass-panel p-5 card-hover"
          >
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-6 h-6 text-white" />
            </div>
            <p className="text-white/50 text-sm mb-1">{stat.label}</p>
            <p className="font-display text-2xl font-bold text-white">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="glass-panel p-6"
        >
          <h3 className="font-display text-lg font-bold text-white mb-6">总体进度</h3>
          <div className="flex justify-center">
            <div className="relative w-48 h-48">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth="12"
                />
                <motion.circle
                  cx="96"
                  cy="96"
                  r="80"
                  fill="none"
                  stroke="url(#progressGradient)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 1.5, ease: 'easeOut' }}
                  strokeDasharray={circumference}
                />
                <defs>
                  <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#d4af37" />
                    <stop offset="100%" stopColor="#ffd700" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-4xl font-bold gold-text">{progressPercent}%</span>
                <span className="text-white/50 text-sm">完成度</span>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="glass-panel p-6"
        >
          <h3 className="font-display text-lg font-bold text-white mb-4">掌握程度排行</h3>
          {topRecords.length === 0 ? (
            <div className="text-center py-8 text-white/40">
              暂无学习数据
            </div>
          ) : (
            <div className="space-y-3">
              {topRecords.map((record, index) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + index * 0.1, duration: 0.3 }}
                  className="flex items-center gap-4"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      index === 0
                        ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-deep-indigo'
                        : index === 1
                        ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-deep-indigo'
                        : index === 2
                        ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white'
                        : 'bg-white/10 text-white/60'
                    }`}
                  >
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-medium">{record.keyName}</span>
                      <span className="text-warm-gold text-sm font-bold">{record.mastery}%</span>
                    </div>
                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${record.mastery}%` }}
                        transition={{ delay: 0.7 + index * 0.1, duration: 0.8 }}
                        className="h-full bg-gradient-to-r from-warm-gold to-glow-gold"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ProgressStats;
