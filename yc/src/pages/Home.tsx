import { motion } from 'framer-motion';
import Header from '../components/Header';
import ControlPanel from '../components/ControlPanel';
import PunnettSquare from '../components/PunnettSquare';
import StatisticsPanel from '../components/StatisticsPanel';
import PeaVisualizer from '../components/PeaVisualizer';
import ComparisonPanel from '../components/ComparisonPanel';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-bio-cream-50 to-white">
      <Header />

      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-3 space-y-6"
          >
            <ControlPanel />
            <ComparisonPanel />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="lg:col-span-6"
          >
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">
                🧬 棋盘格演示
              </h3>
              <PunnettSquare />
            </div>

            <PeaVisualizer />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="lg:col-span-3"
          >
            <StatisticsPanel />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.8 }}
          className="mt-8 bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
        >
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="text-2xl">📚</span>
            孟德尔遗传定律知识卡片
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-bio-green-50 to-bio-green-100 rounded-xl p-5 border border-bio-green-200">
              <div className="text-3xl mb-3">🔬</div>
              <h4 className="font-bold text-bio-green-800 mb-2">分离定律</h4>
              <p className="text-sm text-bio-green-700">
                在形成配子时，成对的遗传因子彼此分离，分别进入不同的配子中，
                导致后代中出现性状的分离现象。
              </p>
              <div className="mt-4 text-xs text-bio-green-600 font-medium">
                核心比例：表现型 3:1，基因型 1:2:1
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border border-blue-200">
              <div className="text-3xl mb-3">🧪</div>
              <h4 className="font-bold text-blue-800 mb-2">自由组合定律</h4>
              <p className="text-sm text-blue-700">
                控制不同性状的遗传因子的分离和组合是互不干扰的，
                在形成配子时，决定同一性状的成对遗传因子彼此分离。
              </p>
              <div className="mt-4 text-xs text-blue-600 font-medium">
                双杂合子自交比例：9:3:3:1
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-5 border border-amber-200">
              <div className="text-3xl mb-3">🌱</div>
              <h4 className="font-bold text-amber-800 mb-2">显隐性关系</h4>
              <p className="text-sm text-amber-700">
                显性遗传因子对隐性遗传因子有显性作用，
                杂合子表现出显性性状，只有纯合隐性才表现隐性性状。
              </p>
              <div className="mt-4 text-xs text-amber-600 font-medium">
                有显性基因即表现显性性状
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <h4 className="font-semibold text-gray-800 mb-3">💡 使用说明</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div className="flex items-start gap-2">
                <span className="text-bio-green-500 font-bold">1.</span>
                <span>在左侧选择实验类型（单对/双对性状）和豌豆性状</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-bio-green-500 font-bold">2.</span>
                <span>设置父本和母本的基因型</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-bio-green-500 font-bold">3.</span>
                <span>点击"开始实验"按钮生成棋盘格</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-bio-green-500 font-bold">4.</span>
                <span>点击"播放动画"观看配子组合的动态过程</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-bio-green-500 font-bold">5.</span>
                <span>查看右侧的统计分析结果</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-bio-green-500 font-bold">6.</span>
                <span>展开对照实验对比不同杂交组合</span>
              </div>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="mt-12 py-6 bg-gray-50 border-t border-gray-200">
        <div className="container mx-auto px-6 text-center text-gray-500 text-sm">
          <p>🧬 孟德尔遗传定律演示 - 探索生命科学的奥秘</p>
          <p className="mt-1">基于 React + TypeScript + Tailwind CSS 构建</p>
        </div>
      </footer>
    </div>
  );
}
