import { motion } from 'framer-motion';
import { Clock, Eye, Target, Trash2, Download } from 'lucide-react';
import { useMusicStore } from '../../store/musicStore';
import { formatDate, formatDuration, exportLearningHistory, clearLearningHistory } from '../../utils/storage';

const Timeline = () => {
  const { learningHistory, endLearningRecord, loadHistory } = useMusicStore();

  const handleExport = () => {
    const data = exportLearningHistory();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learning-history-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (window.confirm('确定要清除所有学习历史吗？此操作不可撤销。')) {
      endLearningRecord();
      clearLearningHistory();
      loadHistory();
    }
  };

  const sortedRecords = [...learningHistory.records].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold gold-text">学习记录</h2>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 btn-outline text-sm"
          >
            <Download className="w-4 h-4" />
            导出数据
          </button>
          <button
            onClick={handleClear}
            className="flex items-center gap-2 px-4 py-2 rounded-full border-2 border-red-500/50 text-red-400 font-medium hover:bg-red-500/10 transition-all text-sm"
          >
            <Trash2 className="w-4 h-4" />
            清除记录
          </button>
        </div>
      </div>

      {sortedRecords.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel p-12 text-center"
        >
          <Clock className="w-16 h-16 text-white/20 mx-auto mb-4" />
          <h3 className="font-display text-xl text-white/60 mb-2">暂无学习记录</h3>
          <p className="text-white/40">开始探索五度圈，你的学习轨迹将记录在这里</p>
        </motion.div>
      ) : (
        <div className="relative pl-8">
          <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-gradient-to-b from-warm-gold via-glow-gold to-transparent" />
          
          {sortedRecords.map((record, index) => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05, duration: 0.4 }}
              className="relative mb-6 timeline-dot"
            >
              <div className="glass-panel p-5 card-hover">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-display text-lg font-bold text-white">{record.keyName}</h4>
                    <div className="flex items-center gap-4 text-sm text-white/50 mt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(record.timestamp)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        查看 {record.viewCount} 次
                      </span>
                      <span className="flex items-center gap-1">
                        <Target className="w-3 h-3" />
                        {formatDuration(record.duration)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-white/50 mb-1">掌握程度</div>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${record.mastery}%` }}
                          transition={{ duration: 1, delay: index * 0.1 }}
                          className="h-full bg-gradient-to-r from-warm-gold to-glow-gold"
                        />
                      </div>
                      <span className="text-sm font-bold text-warm-gold">{record.mastery}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Timeline;
