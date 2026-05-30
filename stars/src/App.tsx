import { useRef, useState } from 'react';
import { useScene } from './hooks/useScene';
import { TitleBar } from './components/TitleBar';
import { ControlPanel } from './components/ControlPanel';
import { TypeSelector } from './components/TypeSelector';
import { KnowledgeBase } from './components/KnowledgeBase';

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showKnowledgeBase, setShowKnowledgeBase] = useState(false);

  const {
    isPlaying,
    speed,
    currentPhase,
    phaseProgress,
    selectedType,
    togglePlay,
    reset,
    changeSpeed,
    changeSupernovaType,
  } = useScene(containerRef);

  return (
    <div className="relative w-full h-full bg-space-dark overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />

      <TitleBar onKnowledgeClick={() => setShowKnowledgeBase(true)} />

      <TypeSelector
        selectedType={selectedType}
        onTypeSelect={changeSupernovaType}
      />

      <ControlPanel
        isPlaying={isPlaying}
        speed={speed}
        currentPhase={currentPhase}
        phaseProgress={phaseProgress}
        onTogglePlay={togglePlay}
        onReset={reset}
        onSpeedChange={changeSpeed}
        onInfoClick={() => setShowKnowledgeBase(true)}
      />

      <KnowledgeBase
        isOpen={showKnowledgeBase}
        onClose={() => setShowKnowledgeBase(false)}
      />

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center z-10">
        <p className="text-xs text-gray-500">
          拖拽旋转 · 滚轮缩放 · 右键平移
        </p>
      </div>
    </div>
  );
}

export default App;
