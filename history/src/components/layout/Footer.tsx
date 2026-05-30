import { motion } from 'framer-motion';

const Footer = () => {
  return (
    <motion.footer
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut', delay: 0.5 }}
      className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-amber-50/95 to-transparent backdrop-blur-sm"
    >
      <div
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"
      />
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-amber-700">
            <span className="font-display text-lg">华夏五千年</span>
            <span className="text-amber-500">|</span>
            <span className="text-sm text-amber-600">文明的传承</span>
          </div>

          <div className="flex items-center gap-6 text-sm text-amber-700">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>夏朝 - 清朝</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-display">约4000年历史</span>
            </div>
          </div>

          <div className="text-xs text-amber-600 opacity-70">
            点击朝代卡片查看详细信息
          </div>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
