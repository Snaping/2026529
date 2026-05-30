import { useState } from 'react';
import { ArrowLeft, Layers, Sun, Moon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { phenomenaData } from '../data/phenomena';
import EclipseAnimation from '../components/phenomena/EclipseAnimation';
import ControlPanel from '../components/ui/ControlPanel';
import PrincipleSection from '../components/ui/PrincipleSection';
import Button from '../components/ui/Button';

export default function EclipsePage() {
  const phenomenon = phenomenaData.find(p => p.id === 'eclipse')!;
  
  const {
    animationState,
    toggleAnimation,
    setPlaybackSpeed,
    resetAnimation
  } = useAppStore();
  
  const [speed, setSpeed] = useState(1);

  const handleReset = () => {
    resetAnimation();
  };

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
                  <span className="px-3 py-1 rounded-full bg-star-orange/10 text-star-orange text-xs font-medium">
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
              
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-star-gold/20 flex items-center justify-center mb-1">
                    <Sun className="w-6 h-6 text-star-gold" />
                  </div>
                  <div className="text-xs text-star-white/50">太阳</div>
                </div>
                <div className="text-2xl text-star-white/30">→</div>
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-space-600/50 flex items-center justify-center mb-1">
                    <Moon className="w-6 h-6 text-star-white/70" />
                  </div>
                  <div className="text-xs text-star-white/50">月球</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            <EclipseAnimation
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
          </div>

          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="font-display text-lg font-semibold text-star-white mb-4">
                日食类型
              </h3>
              
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-star-gold/10 border border-star-gold/30">
                  <div className="font-medium text-star-gold mb-1">日全食</div>
                  <p className="text-sm text-star-white/60">
                    月球完全遮挡太阳盘面，可观测到日冕和贝利珠
                  </p>
                </div>
                
                <div className="p-3 rounded-xl bg-star-orange/10 border border-star-orange/30">
                  <div className="font-medium text-star-orange mb-1">日环食</div>
                  <p className="text-sm text-star-white/60">
                    月球位于远地点，视直径小于太阳，形成金色光环
                  </p>
                </div>
                
                <div className="p-3 rounded-xl bg-star-cyan/10 border border-star-cyan/30">
                  <div className="font-medium text-star-cyan mb-1">日偏食</div>
                  <p className="text-sm text-star-white/60">
                    月球部分遮挡太阳，观测到的是太阳的一部分
                  </p>
                </div>
                
                <div className="p-3 rounded-xl bg-nebula-pink/10 border border-nebula-pink/30">
                  <div className="font-medium text-nebula-pink mb-1">全环食</div>
                  <p className="text-sm text-star-white/60">
                    同一日食中，不同地点可观测到全食或环食
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="font-display text-lg font-semibold text-star-white mb-4">
                日食阶段
              </h3>
              
              <div className="space-y-2">
                {['初亏', '食既', '食甚', '生光', '复圆'].map((stage, i) => (
                  <div key={stage} className="flex items-center gap-3 py-2">
                    <div className="w-8 h-8 rounded-full bg-space-700/50 flex items-center justify-center text-sm font-bold text-star-white/70">
                      {i + 1}
                    </div>
                    <div>
                      <div className="font-medium text-star-white text-sm">{stage}</div>
                      <div className="text-xs text-star-white/50">
                        {i === 0 && '月球开始遮挡太阳'}
                        {i === 1 && '太阳完全被遮挡（仅全食）'}
                        {i === 2 && '遮挡达到最大'}
                        {i === 3 && '月球开始离开（仅全食）'}
                        {i === 4 && '日食完全结束'}
                      </div>
                    </div>
                  </div>
                ))}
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
