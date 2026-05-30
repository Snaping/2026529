import { useState } from 'react';
import { ArrowLeft, Layers, Globe, Eye, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { phenomenaData } from '../data/phenomena';
import OrbitalAnimation from '../components/phenomena/OrbitalAnimation';
import ControlPanel from '../components/ui/ControlPanel';
import PrincipleSection from '../components/ui/PrincipleSection';
import Button from '../components/ui/Button';

export default function OrbitalPage() {
  const phenomenon = phenomenaData.find(p => p.id === 'orbital')!;
  
  const {
    animationState,
    toggleAnimation,
    setPlaybackSpeed,
    resetAnimation
  } = useAppStore();
  
  const [speed, setSpeed] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showTrails, setShowTrails] = useState(true);
  const [showLabels, setShowLabels] = useState(true);

  const handleReset = () => {
    resetAnimation();
  };

  const planets = [
    { name: '水星', period: '0.24年', dist: '5790万km', color: '#b5b5b5' },
    { name: '金星', period: '0.62年', dist: '1.08亿km', color: '#e6c87a' },
    { name: '地球', period: '1.00年', dist: '1.50亿km', color: '#4a9eff' },
    { name: '火星', period: '1.88年', dist: '2.28亿km', color: '#ff6b35' },
    { name: '木星', period: '11.86年', dist: '7.78亿km', color: '#d4a574' }
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-star-white/60 hover:text-star-cyan transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回首页</span>
          </Link>
          
          <div className="glass-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 rounded-full bg-star-cyan/10 text-star-cyan text-xs font-medium">
                    {phenomenon.category}
                  </span>
                  <span className={`difficulty-badge difficulty-${phenomenon.difficulty}`}>
                    {phenomenon.difficulty === 'beginner' ? '入门' : phenomenon.difficulty === 'intermediate' ? '中级' : '进阶'}
                  </span>
                </div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-star-white mb-2">
                  {phenomenon.name}
                </h1>
                <p className="text-star-white/70 max-w-2xl">
                  {phenomenon.description}
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-star-cyan/10 flex items-center justify-center">
                  <Globe className="w-6 h-6 text-star-cyan" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            <OrbitalAnimation
              showOrbits={showOrbits}
              showTrails={showTrails}
              showLabels={showLabels}
              isPlaying={animationState.isPlaying}
              speed={speed}
            />

            <ControlPanel
              isPlaying={animationState.isPlaying}
              currentTime={0}
              duration={100}
              playbackSpeed={animationState.playbackSpeed}
              onPlayPause={toggleAnimation}
              onSpeedChange={(v) => {
                setPlaybackSpeed(v);
                setSpeed(v);
              }}
              onSeek={() => {}}
              onReset={handleReset}
            />

            <div className="glass-card p-4">
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  variant={showOrbits ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setShowOrbits(!showOrbits)}
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  显示轨道
                </Button>
                
                <Button
                  variant={showTrails ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setShowTrails(!showTrails)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  显示轨迹
                </Button>
                
                <Button
                  variant={showLabels ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setShowLabels(!showLabels)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  显示标签
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="font-display text-lg font-semibold text-star-white mb-4">
                行星数据
              </h3>
              
              <div className="space-y-3">
                {planets.map((planet) => (
                  <div
                    key={planet.name}
                    className="p-3 rounded-xl bg-space-800/30 border border-space-700/50"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: planet.color }}
                      />
                      <span className="font-medium text-star-white">{planet.name}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-star-white/50">公转周期</span>
                        <div className="text-star-white/80 font-mono">{planet.period}</div>
                      </div>
                      <div>
                        <span className="text-star-white/50">距离太阳</span>
                        <div className="text-star-white/80 font-mono">{planet.dist}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="font-display text-lg font-semibold text-star-white mb-4">
                开普勒定律
              </h3>
              
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-star-cyan/10 border border-star-cyan/30">
                  <div className="font-medium text-star-cyan mb-1">第一定律（轨道定律）</div>
                  <p className="text-sm text-star-white/60">
                    行星绕太阳运动的轨道是椭圆，太阳位于椭圆的一个焦点上。
                  </p>
                </div>
                
                <div className="p-3 rounded-xl bg-star-gold/10 border border-star-gold/30">
                  <div className="font-medium text-star-gold mb-1">第二定律（面积定律）</div>
                  <p className="text-sm text-star-white/60">
                    行星与太阳的连线在相等时间内扫过的面积相等。
                  </p>
                </div>
                
                <div className="p-3 rounded-xl bg-star-orange/10 border border-star-orange/30">
                  <div className="font-medium text-star-orange mb-1">第三定律（周期定律）</div>
                  <p className="text-sm text-star-white/60">
                    行星公转周期的平方与轨道半长轴的立方成正比。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="p-2 rounded-lg bg-star-orange/10">
              <Layers className="w-5 h-5 text-star-orange" />
            </div>
            <h3 className="font-display text-xl font-semibold text-star-white">
              原理分析
            </h3>
          </div>

          <div className="space-y-6">
            {phenomenon.principles.map((principle, index) => (
              <PrincipleSection
                key={index}
                title={principle.title}
                content={principle.content}
                formulas={principle.formulas}
                isExpanded={index === 0}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
