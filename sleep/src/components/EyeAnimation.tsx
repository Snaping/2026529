import { useEffect, useRef, useState } from 'react';
import { useSleepStore } from '../store/useSleepStore';
import { useAnimationFrame } from '../hooks/useAnimationFrame';

const EyeAnimation = () => {
  const { currentStage } = useSleepStore();
  const [leftEyePos, setLeftEyePos] = useState({ x: 0, y: 0 });
  const [rightEyePos, setRightEyePos] = useState({ x: 0, y: 0 });
  const [eyelidOpen, setEyelidOpen] = useState(1);
  const targetEyelidRef = useRef(1);

  const getEyelidByStage = (stageId: string): number => {
    switch (stageId) {
      case 'wake':
        return 1;
      case 'n1':
        return 0.7;
      case 'n2':
        return 0.3;
      case 'n3':
        return 0.1;
      case 'rem':
        return 0.8;
      default:
        return 1;
    }
  };

  useEffect(() => {
    targetEyelidRef.current = getEyelidByStage(currentStage.id);
  }, [currentStage.id]);

  useAnimationFrame((deltaTime) => {
    const { type, speed, range } = currentStage.eyeMovement;

    setEyelidOpen((prev) => {
      const diff = targetEyelidRef.current - prev;
      return prev + diff * deltaTime * 2;
    });

    if (type === 'none') {
      setLeftEyePos({ x: 0, y: 0 });
      setRightEyePos({ x: 0, y: 0 });
      return;
    }

    const moveSpeed = speed * deltaTime * 10;

    if (type === 'rapid') {
      if (Math.random() < moveSpeed * 0.3) {
        const newX = (Math.random() - 0.5) * range;
        const newY = (Math.random() - 0.5) * range * 0.5;
        setLeftEyePos({ x: newX, y: newY });
        setRightEyePos({ x: newX, y: newY });
      }
    } else if (type === 'slow') {
      setLeftEyePos((prev) => {
        const targetX = (Math.sin(Date.now() * 0.001) * range) / 2;
        const targetY = (Math.cos(Date.now() * 0.0015) * range) / 4;
        return {
          x: prev.x + (targetX - prev.x) * moveSpeed * 0.1,
          y: prev.y + (targetY - prev.y) * moveSpeed * 0.1,
        };
      });
      setRightEyePos((prev) => {
        const targetX = (Math.sin(Date.now() * 0.001) * range) / 2;
        const targetY = (Math.cos(Date.now() * 0.0015) * range) / 4;
        return {
          x: prev.x + (targetX - prev.x) * moveSpeed * 0.1,
          y: prev.y + (targetY - prev.y) * moveSpeed * 0.1,
        };
      });
    } else {
      setLeftEyePos((prev) => ({
        x: prev.x * (1 - deltaTime * 2),
        y: prev.y * (1 - deltaTime * 2),
      }));
      setRightEyePos((prev) => ({
        x: prev.x * (1 - deltaTime * 2),
        y: prev.y * (1 - deltaTime * 2),
      }));
    }
  }, true);

  const eyeTypeLabels: Record<string, string> = {
    rapid: '快速眼动',
    slow: '缓慢移动',
    still: '几乎静止',
    none: '闭合静止',
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-white">眼动状态</h3>
        <span
          className="px-3 py-1 rounded-full text-sm font-medium"
          style={{ backgroundColor: `${currentStage.color}30`, color: currentStage.color }}
        >
          {eyeTypeLabels[currentStage.eyeMovement.type] || '未知'}
        </span>
      </div>

      <div className="flex justify-center items-center gap-16 py-8">
        <div className="relative">
          <svg width="120" height="80" viewBox="0 0 120 80">
            <ellipse
              cx="60"
              cy="40"
              rx="50"
              ry="35"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="3"
            />
            <clipPath id="leftEyeClip">
              <ellipse cx="60" cy="40" rx="45" ry="30" />
            </clipPath>
            <g clipPath="url(#leftEyeClip)">
              <circle
                cx={60 + leftEyePos.x}
                cy={40 + leftEyePos.y}
                r="22"
                fill="#e0f2fe"
              />
              <circle
                cx={60 + leftEyePos.x}
                cy={40 + leftEyePos.y}
                r="12"
                fill="#1e3a5f"
              />
              <circle
                cx={60 + leftEyePos.x + 4}
                cy={40 + leftEyePos.y - 4}
                r="4"
                fill="white"
                opacity="0.8"
              />
            </g>
            <rect
              x="5"
              y={-5 + (1 - eyelidOpen) * 50}
              width="110"
              height={50 * eyelidOpen}
              fill="#1e293b"
              rx="10"
              style={{ transition: 'y 0.3s ease' }}
            />
          </svg>
          <div className="text-center text-slate-400 text-sm mt-2">左眼</div>
        </div>

        <div className="relative">
          <svg width="120" height="80" viewBox="0 0 120 80">
            <ellipse
              cx="60"
              cy="40"
              rx="50"
              ry="35"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="3"
            />
            <clipPath id="rightEyeClip">
              <ellipse cx="60" cy="40" rx="45" ry="30" />
            </clipPath>
            <g clipPath="url(#rightEyeClip)">
              <circle
                cx={60 + rightEyePos.x}
                cy={40 + rightEyePos.y}
                r="22"
                fill="#e0f2fe"
              />
              <circle
                cx={60 + rightEyePos.x}
                cy={40 + rightEyePos.y}
                r="12"
                fill="#1e3a5f"
              />
              <circle
                cx={60 + rightEyePos.x + 4}
                cy={40 + rightEyePos.y - 4}
                r="4"
                fill="white"
                opacity="0.8"
              />
            </g>
            <rect
              x="5"
              y={-5 + (1 - eyelidOpen) * 50}
              width="110"
              height={50 * eyelidOpen}
              fill="#1e293b"
              rx="10"
              style={{ transition: 'y 0.3s ease' }}
            />
          </svg>
          <div className="text-center text-slate-400 text-sm mt-2">右眼</div>
        </div>
      </div>

      <div className="mt-4 p-4 bg-slate-800/50 rounded-xl">
        <p className="text-slate-300 text-sm">
          {currentStage.id === 'rem'
            ? 'REM阶段：眼球快速左右移动，对应生动的梦境活动。大脑视觉皮层活跃，正在"观看"梦境内容。'
            : currentStage.id === 'n3'
            ? '深睡阶段：眼睛完全闭合，几乎没有运动。身体进入深度休息和恢复状态。'
            : currentStage.id === 'wake'
            ? '清醒状态：眼睛可以自由移动，处理视觉信息，大脑保持警觉。'
            : '浅睡阶段：眼球运动减少，眼睑逐渐闭合，意识开始模糊。'}
        </p>
      </div>
    </div>
  );
};

export default EyeAnimation;
