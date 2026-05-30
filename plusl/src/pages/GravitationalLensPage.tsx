import { useState } from 'react';
import { ArrowLeft, Layers, Eye, CircleDot } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { phenomenaData } from '../data/phenomena';
import GravitationalLensAnimation from '../components/phenomena/GravitationalLensAnimation';
import ControlPanel from '../components/ui/ControlPanel';
import PrincipleSection from '../components/ui/PrincipleSection';
import Button from '../components/ui/Button';
import Slider from '../components/ui/Slider';

export default function GravitationalLensPage() {
  const phenomenon = phenomenaData.find(p => p.id === 'lensing')!;
  
  const {
    animationState,
    toggleAnimation,
    setPlaybackSpeed,
    resetAnimation
  } = useAppStore();
  
  const [lensMass, setLensMass] = useState(1e12);
  const [sourceDistance, setSourceDistance] = useState(2e9);
  const [lensDistance, setLensDistance] = useState(1e9);
  const [showEinsteinRing, setShowEinsteinRing] = useState(true);
  const [showLightPaths, setShowLightPaths] = useState(true);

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
                  <span className="px-3 py-1 rounded-full bg-nebula-pink/10 text-nebula-pink text-xs font-medium">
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
                <div className="w-12 h-12 rounded-xl bg-nebula-pink/10 flex items-center justify-center">
                  <CircleDot className="w-6 h-6 text-nebula-pink" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            <GravitationalLensAnimation
              lensMass={lensMass}
              sourceDistance={sourceDistance}
              lensDistance={lensDistance}
              showEinsteinRing={showEinsteinRing}
              showLightPaths={showLightPaths}
              isPlaying={animationState.isPlaying}
            />

            <ControlPanel
              isPlaying={animationState.isPlaying}
              currentTime={0}
              duration={100}
              playbackSpeed={animationState.playbackSpeed}
              onPlayPause={toggleAnimation}
              onSpeedChange={setPlaybackSpeed}
              onSeek={() => {}}
              onReset={handleReset}
            />

            <div className="glass-card p-4">
              <div className="flex flex-wrap items-center gap-4">
                <Button
                  variant={showEinsteinRing ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setShowEinsteinRing(!showEinsteinRing)}
                >
                  <CircleDot className="w-4 h-4 mr-2" />
                  爱因斯坦环
                </Button>
                
                <Button
                  variant={showLightPaths ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setShowLightPaths(!showLightPaths)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  光线路径
                </Button>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="font-display text-lg font-semibold text-star-white mb-6">
                参数控制
              </h3>

              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-star-white/70">透镜质量</span>
                    <span className="text-sm font-mono text-nebula-pink">
                      {(lensMass / 1e12).toFixed(1)} × 10¹² M☉
                    </span>
                  </div>
                  <Slider
                    value={lensMass}
                    min={1e11}
                    max={1e13}
                    step={1e11}
                    onChange={setLensMass}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-star-white/70">光源距离</span>
                    <span className="text-sm font-mono text-nebula-pink">
                      {(sourceDistance / 1e9).toFixed(1)} × 10⁹ 光年
                    </span>
                  </div>
                  <Slider
                    value={sourceDistance}
                    min={5e8}
                    max={5e9}
                    step={1e8}
                    onChange={setSourceDistance}
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-star-white/70">透镜距离</span>
                    <span className="text-sm font-mono text-nebula-pink">
                      {(lensDistance / 1e9).toFixed(1)} × 10⁹ 光年
                    </span>
                  </div>
                  <Slider
                    value={lensDistance}
                    min={1e8}
                    max={3e9}
                    step={1e8}
                    onChange={setLensDistance}
                  />
                </div>
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="font-display text-lg font-semibold text-star-white mb-4">
                引力透镜效应
              </h3>
              
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-star-gold/10 border border-star-gold/30">
                  <div className="font-medium text-star-gold mb-1">爱因斯坦环</div>
                  <p className="text-sm text-star-white/60">
                    当光源、透镜、观测者完美对齐时，形成的环形图像。
                  </p>
                </div>
                
                <div className="p-3 rounded-xl bg-star-cyan/10 border border-star-cyan/30">
                  <div className="font-medium text-star-cyan mb-1">引力弧</div>
                  <p className="text-sm text-star-white/60">
                    部分对齐时形成的弧形放大图像。
                  </p>
                </div>
                
                <div className="p-3 rounded-xl bg-star-orange/10 border border-star-orange/30">
                  <div className="font-medium text-star-orange mb-1">多重成像</div>
                  <p className="text-sm text-star-white/60">
                    同一光源形成多个扭曲的图像。
                  </p>
                </div>
                
                <div className="p-3 rounded-xl bg-nebula-pink/10 border border-nebula-pink/30">
                  <div className="font-medium text-nebula-pink mb-1">微引力透镜</div>
                  <p className="text-sm text-star-white/60">
                    恒星级天体造成的短暂亮度增强。
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="font-display text-lg font-semibold text-star-white mb-4">
                应用领域
              </h3>
              
              <div className="space-y-2 text-sm text-star-white/70">
                <div className="flex items-start gap-2">
                  <span className="text-star-cyan">•</span>
                  <span>探测暗物质分布</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-star-gold">•</span>
                  <span>测量哈勃常数</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-star-orange">•</span>
                  <span>发现遥远星系</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-nebula-pink">•</span>
                  <span>研究系外行星</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-star-cyan">•</span>
                  <span>验证广义相对论</span>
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
