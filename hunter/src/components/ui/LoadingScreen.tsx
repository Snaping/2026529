import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [currentStage, setCurrentStage] = useState('正在初始化场景...');

  const stages = [
    '正在初始化场景...',
    '正在生成远古地形...',
    '正在创建植被系统...',
    '正在生成古生物模型...',
    '正在加载运动捕捉数据...',
    '正在初始化行为AI...',
    '准备就绪！',
  ];

  useEffect(() => {
    const totalDuration = 3000;
    const stageDuration = totalDuration / stages.length;
    let currentStageIndex = 0;

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + (100 / (totalDuration / 50));
        
        const newStageIndex = Math.min(
          stages.length - 1,
          Math.floor(newProgress / (100 / stages.length))
        );
        
        if (newStageIndex !== currentStageIndex) {
          currentStageIndex = newStageIndex;
          setCurrentStage(stages[currentStageIndex]);
        }

        if (newProgress >= 100) {
          clearInterval(progressInterval);
          setCurrentStage(stages[stages.length - 1]);
          setTimeout(onComplete, 500);
          return 100;
        }
        
        return newProgress;
      });
    }, 50);

    return () => clearInterval(progressInterval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-b from-gray-950 via-amber-950/30 to-gray-950 flex flex-col items-center justify-center">
      <div className="relative mb-12">
        <svg width="200" height="120" viewBox="0 0 200 120" className="text-amber-600">
          <defs>
            <linearGradient id="boneGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F5DEB3" />
              <stop offset="100%" stopColor="#D4A574" />
            </linearGradient>
          </defs>
          
          <ellipse cx="30" cy="60" rx="25" ry="18" fill="url(#boneGradient)" />
          <rect x="30" y="52" width="140" height="16" fill="url(#boneGradient)" rx="4" />
          <ellipse cx="170" cy="60" rx="25" ry="18" fill="url(#boneGradient)" />
          
          <path 
            d="M 130 40 L 145 25 L 150 30 L 135 45 Z" 
            fill="#F5DEB3"
            className="animate-pulse"
            style={{ 
              strokeDasharray: 1000,
              strokeDashoffset: 1000 - (progress / 100) * 1000,
            }}
          />
          
          <path 
            d="M 135 80 L 150 95 L 145 100 L 130 85 Z" 
            fill="#F5DEB3"
            className="animate-pulse"
          />
        </svg>
        
        <div 
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-32 h-2 bg-gray-800 rounded-full overflow-hidden"
        >
          <div 
            className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <h1 
        className="text-4xl font-bold text-amber-200 mb-4 tracking-widest"
        style={{ fontFamily: "'Cinzel', serif" }}
      >
        剑齿虎捕猎场景
      </h1>
      
      <p className="text-amber-200/60 text-lg mb-8 italic">
        Smilodon Hunting Simulation
      </p>

      <div className="text-center">
        <p className="text-amber-300 text-lg mb-3 font-medium">
          {currentStage}
        </p>
        <p className="text-amber-200/60 font-mono text-2xl">
          {Math.round(progress)}%
        </p>
      </div>

      <div className="absolute bottom-8 text-center">
        <p className="text-amber-200/40 text-sm">
          基于运动捕捉数据的古生物行为模拟
        </p>
        <p className="text-amber-200/30 text-xs mt-2">
          更新世 · 北美草原 · 约100万年前
        </p>
      </div>
    </div>
  );
}
