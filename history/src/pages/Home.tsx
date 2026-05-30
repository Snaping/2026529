import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDynasty } from '../hooks/useDynasty';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Timeline from '../components/timeline/Timeline';
import AnimatedBackground, { CloudDecoration } from '../components/animation/AnimatedBackground';
import { Dynasty } from '../types';

const Home = () => {
  const navigate = useNavigate();
  const {
    dynasties,
    currentDynasty,
    currentDynastyId,
    currentIndex,
    hasNext,
    hasPrev,
    isAutoPlaying,
    setCurrentDynasty,
    goToNext,
    goToPrev,
    goToFirst,
    toggleAutoPlay,
  } = useDynasty();

  useEffect(() => {
    if (!isAutoPlaying) return;

    const timer = setInterval(() => {
      if (hasNext) {
        goToNext();
      } else {
        goToFirst();
      }
    }, 5000);

    return () => clearInterval(timer);
  }, [isAutoPlaying, hasNext, goToNext, goToFirst]);

  const handleSelectDynasty = (dynasty: Dynasty) => {
    setCurrentDynasty(dynasty);
  };

  const handleViewDetail = () => {
    if (currentDynastyId) {
      navigate(`/dynasty/${currentDynastyId}`);
    }
  };

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />
      <CloudDecoration />

      <Header
        showNavControls
        onPrev={goToPrev}
        onNext={goToNext}
        hasPrev={hasPrev}
        hasNext={hasNext}
        isAutoPlaying={isAutoPlaying}
        onToggleAutoPlay={toggleAutoPlay}
        onReset={goToFirst}
      />

      <main className="pt-28 pb-32 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="text-center mb-12"
          >
            <motion.h1
              className="font-display text-5xl md:text-7xl text-amber-900 mb-4"
              style={{
                textShadow: '3px 3px 6px rgba(212, 175, 55, 0.4)',
              }}
            >
              华夏五千年
            </motion.h1>
            <motion.p
              className="font-display text-xl md:text-2xl text-amber-700 max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              穿越时空，领略中国历史朝代的辉煌变迁
            </motion.p>
          </motion.div>

          <Timeline
            dynasties={dynasties}
            onSelect={handleSelectDynasty}
            activeDynastyId={currentDynastyId}
            isAutoPlaying={isAutoPlaying}
          />

          {currentDynasty && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-12"
            >
              <div
                className="scroll-container max-w-4xl mx-auto"
                style={{
                  background: `linear-gradient(135deg, ${currentDynasty.primaryColor}08 0%, #F5F0E6 50%, ${currentDynasty.secondaryColor}08 100%)`,
                }}
              >
                <div className="text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: 'spring' }}
                    className="text-8xl mb-6"
                  >
                    {currentDynasty.id === 'xia' && '🏛️'}
                    {currentDynasty.id === 'shang' && '📜'}
                    {currentDynasty.id === 'zhou' && '⚔️'}
                    {currentDynasty.id === 'qin' && '🏰'}
                    {currentDynasty.id === 'han' && '🐉'}
                    {currentDynasty.id === 'tang' && '👑'}
                    {currentDynasty.id === 'song' && '🎨'}
                    {currentDynasty.id === 'ming' && '⛵'}
                    {currentDynasty.id === 'qing' && '🏯'}
                  </motion.div>

                  <motion.h2
                    className="font-display text-5xl mb-4"
                    style={{ color: currentDynasty.primaryColor }}
                  >
                    {currentDynasty.name}
                  </motion.h2>

                  <motion.div
                    className="flex items-center justify-center gap-4 mb-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                  >
                    <span
                      className="px-4 py-2 rounded-full text-sm font-bold text-white"
                      style={{ backgroundColor: currentDynasty.primaryColor }}
                    >
                      {currentDynasty.duration}年
                    </span>
                    <span className="text-amber-700">
                      {currentDynasty.startYear < 0 ? `公元前${Math.abs(currentDynasty.startYear)}年` : `公元${currentDynasty.startYear}年`} - 
                      {currentDynasty.endYear < 0 ? `公元前${Math.abs(currentDynasty.endYear)}年` : `公元${currentDynasty.endYear}年`}
                    </span>
                  </motion.div>

                  <motion.p
                    className="text-amber-800 text-lg leading-relaxed mb-8 max-w-3xl mx-auto"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    style={{ textIndent: '2em' }}
                  >
                    {currentDynasty.description}
                  </motion.p>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleViewDetail}
                    className="px-8 py-4 rounded-xl font-display text-xl text-white transition-all"
                    style={{
                      background: `linear-gradient(135deg, ${currentDynasty.primaryColor} 0%, ${currentDynasty.secondaryColor} 100%)`,
                      boxShadow: `0 8px 30px ${currentDynasty.primaryColor}40`,
                    }}
                  >
                    查看详细历史 →
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {!currentDynasty && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-center mt-16"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="inline-flex items-center gap-3 px-6 py-3 bg-amber-100/80 rounded-full border border-amber-300/50"
              >
                <span className="text-2xl">👆</span>
                <span className="font-display text-amber-800">点击上方朝代卡片开始探索</span>
              </motion.div>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-16 grid grid-cols-3 gap-8 max-w-3xl mx-auto"
          >
            {[
              { label: '主要朝代', value: '9', icon: '📚' },
              { label: '历史跨度', value: '约4000年', icon: '⏳' },
              { label: '历史人物', value: '40+', icon: '👤' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 + index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl mb-2">{stat.icon}</div>
                <div
                  className="font-display text-3xl mb-1"
                  style={{ color: '#D4AF37' }}
                >
                  {stat.value}
                </div>
                <div className="text-amber-700 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
