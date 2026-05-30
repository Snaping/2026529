import { useState, useEffect } from 'react';
import { MainScene } from '../components/scene/MainScene';
import { TopBar } from '../components/ui/TopBar';
import { ControlPanel } from '../components/ui/ControlPanel';
import { InfoPanel } from '../components/ui/InfoPanel';
import { LoadingScreen } from '../components/ui/LoadingScreen';

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        const event = new CustomEvent('togglePlay');
        window.dispatchEvent(event);
      }
      if (e.code === 'KeyR') {
        const event = new CustomEvent('resetScene');
        window.dispatchEvent(event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {isLoading && <LoadingScreen onComplete={handleLoadingComplete} />}
      
      <div className={`absolute inset-0 transition-opacity duration-1000 ${isLoading ? 'opacity-0' : 'opacity-100'}`}>
        <MainScene />
      </div>
      
      {!isLoading && (
        <>
          <TopBar />
          <ControlPanel />
          <InfoPanel />
          
          <div className="fixed bottom-32 left-6 z-40">
            <div className="bg-black/40 backdrop-blur-sm rounded-lg px-4 py-3 text-amber-200/60 text-xs">
              <div className="font-medium text-amber-200/80 mb-1">操作提示</div>
              <div>空格键 - 播放/暂停</div>
              <div>R键 - 重置场景</div>
              <div>点击生物 - 查看信息</div>
              <div>鼠标拖动（自由视角）- 旋转视角</div>
            </div>
          </div>
          
          <div className="fixed top-24 left-6 z-40">
            <div className="bg-black/40 backdrop-blur-sm rounded-lg px-4 py-3 max-w-xs">
              <h3 
                className="text-amber-300 font-bold mb-2 text-sm"
                style={{ fontFamily: "'Cinzel', serif" }}
              >
                场景说明
              </h3>
              <p className="text-amber-100/70 text-xs leading-relaxed">
                这是一个更新世北美草原的古生物行为模拟场景。
                刃齿虎（Smilodon）正在追踪一群野马，
                展示其独特的潜伏-突袭捕猎策略。
                周围还有猛犸象、大地懒等更新世典型生物。
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
