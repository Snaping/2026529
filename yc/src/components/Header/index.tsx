import { motion } from 'framer-motion';
import { Dna, BookOpen } from 'lucide-react';

export default function Header() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden bg-gradient-to-r from-bio-green-700 via-bio-green-600 to-bio-green-500 text-white"
    >
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full bg-white blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-white blur-3xl"></div>
      </div>

      <div className="absolute inset-0 opacity-20">
        <svg className="w-full h-full" viewBox="0 0 400 100" preserveAspectRatio="none">
          <motion.path
            d="M0,50 Q50,20 100,50 T200,50 T300,50 T400,50"
            stroke="white"
            strokeWidth="2"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
          <motion.path
            d="M0,50 Q50,80 100,50 T200,50 T300,50 T400,50"
            stroke="white"
            strokeWidth="2"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear', delay: 0.5 }}
          />
        </svg>
      </div>

      <div className="relative z-10 container mx-auto px-6 py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm"
            >
              <Dna className="w-10 h-10" />
            </motion.div>
            <div>
              <h1 className="text-3xl font-bold text-shadow">孟德尔遗传定律演示</h1>
              <p className="text-white/80 mt-1">豌豆杂交实验 · 棋盘格分析 · 性状分离比</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl backdrop-blur-sm">
            <BookOpen className="w-5 h-5" />
            <span className="text-sm">探索遗传学奥秘</span>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-6 flex flex-wrap gap-3"
        >
          <span className="px-4 py-2 bg-white/20 rounded-full text-sm backdrop-blur-sm">
            🧬 分离定律
          </span>
          <span className="px-4 py-2 bg-white/20 rounded-full text-sm backdrop-blur-sm">
            📊 棋盘格分析
          </span>
          <span className="px-4 py-2 bg-white/20 rounded-full text-sm backdrop-blur-sm">
            🌱 性状可视化
          </span>
          <span className="px-4 py-2 bg-white/20 rounded-full text-sm backdrop-blur-sm">
            📈 比例统计
          </span>
        </motion.div>
      </div>
    </motion.header>
  );
}
