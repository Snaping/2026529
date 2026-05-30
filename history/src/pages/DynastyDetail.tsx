import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Users, Calendar, Lightbulb, BookOpen } from 'lucide-react';
import { getDynastyById, getDynastyIndex, dynasties } from '../data';
import { formatYear } from '../hooks/useDynasty';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import AnimatedBackground, { CloudDecoration, InkTransition } from '../components/animation/AnimatedBackground';
import DynastyInfo from '../components/dynasty/DynastyInfo';
import InfluenceCard from '../components/dynasty/InfluenceCard';
import PersonCard from '../components/person/PersonCard';
import EventTimeline from '../components/event/EventTimeline';

type TabType = 'overview' | 'persons' | 'events' | 'influence';

const DynastyDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionColor, setTransitionColor] = useState('#000');

  const dynasty = id ? getDynastyById(id) : undefined;
  const currentIndex = id ? getDynastyIndex(id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < dynasties.length - 1;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const handlePrev = () => {
    if (!hasPrev || !dynasty) return;
    setTransitionColor(dynasty.primaryColor);
    setIsTransitioning(true);
    setTimeout(() => {
      const prevDynasty = dynasties[currentIndex - 1];
      navigate(`/dynasty/${prevDynasty.id}`);
    }, 400);
    setTimeout(() => setIsTransitioning(false), 800);
  };

  const handleNext = () => {
    if (!hasNext || !dynasty) return;
    setTransitionColor(dynasty.primaryColor);
    setIsTransitioning(true);
    setTimeout(() => {
      const nextDynasty = dynasties[currentIndex + 1];
      navigate(`/dynasty/${nextDynasty.id}`);
    }, 400);
    setTimeout(() => setIsTransitioning(false), 800);
  };

  const handleGoHome = () => {
    navigate('/');
  };

  if (!dynasty) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <div className="text-center">
          <div className="text-6xl mb-4">🏺</div>
          <h2 className="font-display text-3xl text-amber-800 mb-4">未找到该朝代</h2>
          <button
            onClick={handleGoHome}
            className="px-6 py-3 bg-amber-500 text-white rounded-xl font-display hover:bg-amber-600 transition-colors"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: TabType; label: string; icon: typeof Users }> = [
    { id: 'overview', label: '朝代概览', icon: BookOpen },
    { id: 'persons', label: '历史人物', icon: Users },
    { id: 'events', label: '大事件', icon: Calendar },
    { id: 'influence', label: '后世影响', icon: Lightbulb },
  ];

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground
        primaryColor={dynasty.primaryColor}
        secondaryColor={dynasty.secondaryColor}
      />
      <CloudDecoration />
      <InkTransition isActive={isTransitioning} color={transitionColor} />

      <Header
        showBackButton
        onBack={handleGoHome}
        showNavControls
        onPrev={handlePrev}
        onNext={handleNext}
        hasPrev={hasPrev}
        hasNext={hasNext}
        title={dynasty.name}
      />

      <main className="pt-28 pb-32 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="inline-block"
            >
              <div
                className="w-28 h-28 rounded-full flex items-center justify-center text-6xl mx-auto mb-4"
                style={{
                  background: `linear-gradient(135deg, ${dynasty.primaryColor} 0%, ${dynasty.secondaryColor} 100%)`,
                  boxShadow: `0 12px 40px ${dynasty.primaryColor}40`,
                }}
              >
                {dynasty.id === 'xia' && '🏛️'}
                {dynasty.id === 'shang' && '📜'}
                {dynasty.id === 'zhou' && '⚔️'}
                {dynasty.id === 'qin' && '🏰'}
                {dynasty.id === 'han' && '🐉'}
                {dynasty.id === 'tang' && '👑'}
                {dynasty.id === 'song' && '🎨'}
                {dynasty.id === 'ming' && '⛵'}
                {dynasty.id === 'qing' && '🏯'}
              </div>
            </motion.div>

            <motion.h1
              className="font-display text-5xl md:text-6xl mb-3"
              style={{ color: dynasty.primaryColor }}
            >
              {dynasty.name}
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center justify-center gap-4"
            >
              <span
                className="px-4 py-2 rounded-full text-sm font-bold text-white"
                style={{ backgroundColor: dynasty.primaryColor }}
              >
                {dynasty.duration}年
              </span>
              <span className="text-amber-700 font-display">
                {formatYear(dynasty.startYear)} - {formatYear(dynasty.endYear)}
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex justify-center gap-2 mb-8 flex-wrap"
          >
            {tabs.map((tab, index) => (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-display transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'text-white shadow-lg'
                    : 'bg-white/60 text-amber-800 hover:bg-white/80'
                }`}
                style={{
                  backgroundColor: activeTab === tab.id ? dynasty.primaryColor : undefined,
                  boxShadow: activeTab === tab.id ? `0 4px 20px ${dynasty.primaryColor}40` : undefined,
                  animationDelay: `${0.4 + index * 0.1}s`,
                }}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </motion.button>
            ))}
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              {activeTab === 'overview' && (
                <div>
                  <DynastyInfo dynasty={dynasty} />

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white/60 backdrop-blur-sm rounded-2xl p-8 border-2 mb-8"
                    style={{ borderColor: dynasty.primaryColor + '30' }}
                  >
                    <h3 className="font-display text-2xl mb-4" style={{ color: dynasty.primaryColor }}>
                      朝代简介
                    </h3>
                    <p className="text-amber-900 leading-relaxed text-lg" style={{ textIndent: '2em' }}>
                      {dynasty.description}
                    </p>
                  </motion.div>
                </div>
              )}

              {activeTab === 'persons' && (
                <div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mb-6"
                  >
                    <h3 className="font-display text-3xl mb-2" style={{ color: dynasty.primaryColor }}>
                      重要历史人物
                    </h3>
                    <p className="text-amber-700">点击卡片翻转查看详细信息</p>
                  </motion.div>

                  <div className="flex flex-wrap justify-center gap-8">
                    {dynasty.persons.map((person, index) => (
                      <PersonCard
                        key={person.id}
                        person={person}
                        index={index}
                        primaryColor={dynasty.primaryColor}
                      />
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'events' && (
                <div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mb-8"
                  >
                    <h3 className="font-display text-3xl mb-2" style={{ color: dynasty.primaryColor }}>
                      重大历史事件
                    </h3>
                    <p className="text-amber-700">点击事件展开查看详细内容</p>
                  </motion.div>

                  <div className="max-w-3xl mx-auto">
                    <EventTimeline
                      events={dynasty.events}
                      primaryColor={dynasty.primaryColor}
                    />
                  </div>
                </div>
              )}

              {activeTab === 'influence' && (
                <div className="max-w-4xl mx-auto">
                  <InfluenceCard
                    influence={dynasty.influence}
                    primaryColor={dynasty.primaryColor}
                  />
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-12 flex justify-center gap-4"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={handlePrev}
              disabled={!hasPrev}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-display transition-all ${
                hasPrev
                  ? 'bg-white/80 text-amber-800 hover:bg-white'
                  : 'bg-gray-100/50 text-gray-400 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
              <span>上一个朝代</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNext}
              disabled={!hasNext}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-display transition-all ${
                hasNext
                  ? 'bg-white/80 text-amber-800 hover:bg-white'
                  : 'bg-gray-100/50 text-gray-400 cursor-not-allowed'
              }`}
            >
              <span>下一个朝代</span>
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-8 text-center"
          >
            <div className="inline-flex items-center gap-2 text-amber-600 text-sm">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span>朝代 {currentIndex + 1} / {dynasties.length}</span>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default DynastyDetail;
