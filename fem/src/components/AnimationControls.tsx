import React, { useEffect, useRef } from 'react';

interface AnimationControlsProps {
  isAnimating: boolean;
  setIsAnimating: (animating: boolean) => void;
  animationProgress: number;
  setAnimationProgress: (progress: number) => void;
  animationSpeed: number;
  setAnimationSpeed: (speed: number) => void;
}

export const AnimationControls: React.FC<AnimationControlsProps> = ({
  isAnimating,
  setIsAnimating,
  animationProgress,
  setAnimationProgress,
  animationSpeed,
  setAnimationSpeed,
}) => {
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (isAnimating) {
      const animate = (time: number) => {
        if (lastTimeRef.current === 0) {
          lastTimeRef.current = time;
        }

        const deltaTime = (time - lastTimeRef.current) / 1000;
        lastTimeRef.current = time;

        const newProgress = animationProgress + deltaTime * animationSpeed * 0.5;
        if (newProgress >= 1) {
          setIsAnimating(false);
          setAnimationProgress(1);
        } else {
          setAnimationProgress(newProgress);
          animationRef.current = requestAnimationFrame(animate);
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    } else {
      lastTimeRef.current = 0;
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isAnimating, animationSpeed, animationProgress, setAnimationProgress, setIsAnimating]);

  const handlePlay = () => {
    if (animationProgress >= 1) {
      setAnimationProgress(0);
    }
    setIsAnimating(true);
  };

  const handlePause = () => {
    setIsAnimating(false);
  };

  const handleReset = () => {
    setIsAnimating(false);
    setAnimationProgress(0);
  };

  const handleStepForward = () => {
    setIsAnimating(false);
    setAnimationProgress(Math.min(1, animationProgress + 0.1));
  };

  const handleStepBackward = () => {
    setIsAnimating(false);
    setAnimationProgress(Math.max(0, animationProgress - 0.1));
  };

  return (
    <div className="flex items-center justify-center gap-4 bg-slate-800/80 backdrop-blur px-6 py-3 rounded-full border border-slate-700">
      <button
        onClick={handleReset}
        className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
        title="重置"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>

      <button
        onClick={handleStepBackward}
        className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
        title="后退一步"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.333 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z" />
        </svg>
      </button>

      {isAnimating ? (
        <button
          onClick={handlePause}
          className="w-14 h-14 flex items-center justify-center rounded-full bg-cyan-500 hover:bg-cyan-400 text-white shadow-lg shadow-cyan-500/30 transition-all hover:scale-105"
          title="暂停"
        >
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
          </svg>
        </button>
      ) : (
        <button
          onClick={handlePlay}
          className="w-14 h-14 flex items-center justify-center rounded-full bg-cyan-500 hover:bg-cyan-400 text-white shadow-lg shadow-cyan-500/30 transition-all hover:scale-105"
          title="播放"
        >
          <svg className="w-7 h-7 ml-1" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </button>
      )}

      <button
        onClick={handleStepForward}
        className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
        title="前进一步"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.933 12.8a1 1 0 000-1.6L6.6 7.2A1 1 0 005 8v8a1 1 0 001.6.8l5.333-4zM19.933 12.8a1 1 0 000-1.6l-5.333-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.333-4z" />
        </svg>
      </button>

      <div className="flex items-center gap-2 ml-4">
        <span className="text-xs text-slate-400">速度:</span>
        <input
          type="range"
          min={0.1}
          max={3}
          step={0.1}
          value={animationSpeed}
          onChange={(e) => setAnimationSpeed(parseFloat(e.target.value))}
          className="w-20 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
        <span className="text-xs text-cyan-400 font-mono w-10">
          {animationSpeed.toFixed(1)}x
        </span>
      </div>

      <div className="w-32 ml-4">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-400">进度</span>
          <span className="text-cyan-400 font-mono">
            {(animationProgress * 100).toFixed(0)}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={animationProgress}
          onChange={(e) => {
            setIsAnimating(false);
            setAnimationProgress(parseFloat(e.target.value));
          }}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
      </div>
    </div>
  );
};
