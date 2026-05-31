import { motion } from 'framer-motion';
import Timeline from '../components/History/Timeline';
import ProgressStats from '../components/History/ProgressStats';

const History = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-12 px-4"
    >
      <div className="container mx-auto max-w-5xl">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">
            <span className="gold-text">学习历史</span>
          </h1>
          <p className="text-white/50 max-w-2xl mx-auto">
            追踪你的学习进度，查看已掌握的调式和学习轨迹
          </p>
        </motion.div>

        <div className="space-y-10">
          <ProgressStats />
          <Timeline />
        </div>
      </div>
    </motion.div>
  );
};

export default History;
