import { useState, useCallback, useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { AnimationState, ControlState } from '../types';
import { ANIMATION_CONFIG, VISUAL_SCALE, COLORS } from '../data/constants';
import { KNOWLEDGE_POINTS } from '../data/knowledge';
import { useAnimationLoop } from '../hooks/useAnimationLoop';
import { AnimationCanvas } from '../components/AnimationCanvas';
import { ControlPanel } from '../components/ControlPanel';
import { KnowledgeCard } from '../components/KnowledgeCard';
import { DataPanel } from '../components/DataPanel';

const initialAnimationState: AnimationState = {
  venus: {
    x: VISUAL_SCALE.VENUS_ORBIT_SCALE,
    y: 0,
    angle: 0,
    velocity: 0,
    radius: VISUAL_SCALE.VENUS_DISPLAY_RADIUS,
    orbitRadius: VISUAL_SCALE.VENUS_ORBIT_SCALE,
  },
  earth: {
    x: -VISUAL_SCALE.EARTH_ORBIT_SCALE,
    y: 0,
    angle: Math.PI,
    velocity: 0,
    radius: VISUAL_SCALE.EARTH_DISPLAY_RADIUS,
    orbitRadius: VISUAL_SCALE.EARTH_ORBIT_SCALE,
  },
  sun: {
    x: 0,
    y: 0,
    radius: VISUAL_SCALE.SUN_DISPLAY_RADIUS,
  },
  transit: {
    isTransiting: false,
    transitProgress: 0,
    shadowX: 0,
    shadowY: 0,
    shadowSize: 0,
    entryTime: 0,
    exitTime: 0,
  },
  time: 0,
  trajectoryPoints: [],
};

const initialControlState: ControlState = {
  isPlaying: true,
  speed: ANIMATION_CONFIG.defaultSpeed,
  viewScale: ANIMATION_CONFIG.defaultViewScale,
  showOrbits: true,
  showTrajectory: true,
};

export default function Home() {
  const [animationState, setAnimationState] = useState<AnimationState>(initialAnimationState);
  const [controlState, setControlState] = useState<ControlState>(initialControlState);
  const [expandedKnowledge, setExpandedKnowledge] = useState<string | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleStateUpdate = useCallback((state: AnimationState) => {
    setAnimationState(state);
  }, []);

  const { reset } = useAnimationLoop({
    controlState,
    onStateUpdate: handleStateUpdate,
  });

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCanvasSize({
          width: rect.width,
          height: rect.height,
        });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handlePlayToggle = useCallback(() => {
    setControlState((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
  }, []);

  const handleSpeedChange = useCallback((speed: number) => {
    setControlState((prev) => ({ ...prev, speed }));
  }, []);

  const handleViewScaleChange = useCallback((viewScale: number) => {
    setControlState((prev) => ({ ...prev, viewScale }));
  }, []);

  const handleReset = useCallback(() => {
    reset();
    setAnimationState(initialAnimationState);
  }, [reset]);

  const handleToggleOrbits = useCallback(() => {
    setControlState((prev) => ({ ...prev, showOrbits: !prev.showOrbits }));
  }, []);

  const handleToggleTrajectory = useCallback(() => {
    setControlState((prev) => ({ ...prev, showTrajectory: !prev.showTrajectory }));
  }, []);

  const handleKnowledgeToggle = useCallback((id: string) => {
    setExpandedKnowledge((prev) => (prev === id ? null : id));
  }, []);

  return (
    <div className="w-full h-full flex flex-col lg:flex-row" style={{ background: COLORS.space }}>
      <div ref={containerRef} className="flex-1 relative">
        <AnimationCanvas
          animationState={animationState}
          controlState={controlState}
          width={canvasSize.width}
          height={canvasSize.height}
        />

        <DataPanel animationState={animationState} />

        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 text-center">
          <h1
            className="text-2xl font-bold flex items-center gap-2 justify-center"
            style={{ color: COLORS.accentGold }}
          >
            <Sparkles className="w-6 h-6" />
            行星凌日几何
            <Sparkles className="w-6 h-6" />
          </h1>
          <p className="text-sm text-gray-400 mt-1">金星凌日现象演示平台</p>
        </div>

        <ControlPanel
          controlState={controlState}
          onPlayToggle={handlePlayToggle}
          onSpeedChange={handleSpeedChange}
          onViewScaleChange={handleViewScaleChange}
          onReset={handleReset}
          onToggleOrbits={handleToggleOrbits}
          onToggleTrajectory={handleToggleTrajectory}
        />
      </div>

      <div
        className="w-full lg:w-96 p-4 overflow-y-auto"
        style={{
          background: 'linear-gradient(180deg, rgba(10, 14, 39, 0.95) 0%, rgba(26, 31, 58, 0.95) 100%)',
          borderLeft: `1px solid ${COLORS.cardBorder}`,
        }}
      >
        <div className="mb-4">
          <h2
            className="text-lg font-bold mb-2 flex items-center gap-2"
            style={{ color: COLORS.accentGold }}
          >
            知识点解析
          </h2>
          <p className="text-xs text-gray-400">
            点击卡片展开详细内容，了解数学、物理、天文学多学科知识
          </p>
        </div>

        <div className="space-y-3">
          {KNOWLEDGE_POINTS.map((knowledge) => (
            <KnowledgeCard
              key={knowledge.id}
              knowledge={knowledge}
              isExpanded={expandedKnowledge === knowledge.id}
              onToggle={() => handleKnowledgeToggle(knowledge.id)}
            />
          ))}
        </div>

        <div
          className="mt-6 p-4 rounded-xl text-center"
          style={{
            background: 'rgba(255, 215, 0, 0.05)',
            border: '1px solid rgba(255, 215, 0, 0.2)',
          }}
        >
          <p className="text-xs text-gray-400">
            下一次金星凌日将发生在
          </p>
          <p
            className="text-xl font-bold mt-1 font-orbitron"
            style={{ color: COLORS.accentGold }}
          >
            2117年12月11日
          </p>
          <p className="text-xs text-gray-500 mt-1">
            周期：8年 - 105.5年 - 8年 - 121.5年
          </p>
        </div>
      </div>
    </div>
  );
}
