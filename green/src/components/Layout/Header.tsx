import { motion } from 'framer-motion';
import { Globe2, BarChart3, Play, RotateCcw, Layers, Info } from 'lucide-react';
import { useClimateStore } from '../../store/useClimateStore';

const Header = () => {
  const { 
    currentView, 
    setCurrentView, 
    isAnimating, 
    startZoneAnimation, 
    resetAnimation,
    showLatitudeLines,
    toggleLatitudeLines
  } = useClimateStore();

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="absolute top-0 left-0 right-0 z-40 px-6 py-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-earth-400 to-vegetation-500 flex items-center justify-center">
            <Globe2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              <span className="text-gradient">地理动画平台</span>
            </h1>
            <p className="text-xs text-white/60">气候带与植被分布探索</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="glass-panel p-1 flex items-center gap-1">
            <button
              onClick={() => setCurrentView('globe')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                currentView === 'globe'
                  ? 'bg-white/20 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <Globe2 className="w-4 h-4" />
              地球视图
            </button>
            <button
              onClick={() => setCurrentView('analysis')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                currentView === 'analysis'
                  ? 'bg-white/20 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              数据分析
            </button>
          </div>

          {currentView === 'globe' && (
            <>
              <button
                onClick={toggleLatitudeLines}
                className={`glass-button px-3 py-2 flex items-center gap-2 text-sm ${
                  showLatitudeLines ? 'bg-earth-500/30 border-earth-400/50' : ''
                }`}
              >
                <Layers className="w-4 h-4" />
                纬度线
              </button>
              <button
                onClick={isAnimating ? resetAnimation : startZoneAnimation}
                className={`glass-button px-4 py-2 flex items-center gap-2 text-sm ${
                  isAnimating ? 'bg-red-500/30 border-red-400/50' : 'bg-vegetation-500/30 border-vegetation-400/50'
                }`}
              >
                {isAnimating ? (
                  <>
                    <RotateCcw className="w-4 h-4" />
                    停止
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    自动演示
                  </>
                )}
              </button>
            </>
          )}

          <button className="glass-button p-2">
            <Info className="w-5 h-5 text-white/70" />
          </button>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
