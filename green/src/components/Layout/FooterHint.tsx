import { motion } from 'framer-motion';
import { MousePointer2, Move, ZoomIn } from 'lucide-react';
import VegetationLegend from '../Globe/VegetationLegend';

const FooterHint = () => {
  return (
    <motion.footer
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1 }}
      className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40"
    >
      <div className="glass-panel px-4 py-3 flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-white/60">
          <MousePointer2 className="w-4 h-4" />
          <span className="hidden sm:inline">点击查看详情</span>
          <span className="sm:hidden">点击</span>
        </div>
        <div className="w-px h-5 bg-white/20" />
        <div className="flex items-center gap-2 text-sm text-white/60">
          <Move className="w-4 h-4" />
          <span className="hidden sm:inline">拖拽旋转地球</span>
          <span className="sm:hidden">旋转</span>
        </div>
        <div className="w-px h-5 bg-white/20" />
        <div className="flex items-center gap-2 text-sm text-white/60">
          <ZoomIn className="w-4 h-4" />
          <span className="hidden sm:inline">滚轮缩放</span>
          <span className="sm:hidden">缩放</span>
        </div>
        <div className="w-px h-5 bg-white/20" />
        <div className="relative">
          <VegetationLegend />
        </div>
      </div>
    </motion.footer>
  );
};

export default FooterHint;
