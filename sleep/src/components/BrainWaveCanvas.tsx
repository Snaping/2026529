import { useEffect, useRef } from 'react';
import { useSleepStore } from '../store/useSleepStore';
import { brainWaveColors, brainWaveLabels, brainWaveDescriptions } from '../data/sleepData';
import { generateWaveValue, addNoise } from '../utils/waveGenerator';

const BrainWaveCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef<Record<string, number>>({
    delta: 0,
    theta: 0,
    alpha: 0,
    beta: 0,
  });
  const animationRef = useRef<number>();
  const { currentBrainWaves, currentStage } = useSleepStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = 280;
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const waveTypes = ['delta', 'theta', 'alpha', 'beta'] as const;
    const waveHeights = [50, 100, 150, 200];

    const animate = () => {
      if (!ctx || !canvas) return;

      ctx.fillStyle = 'rgba(15, 15, 26, 0.95)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 35) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      waveTypes.forEach((waveType, index) => {
        const waveConfig = currentBrainWaves[waveType];
        const color = brainWaveColors[waveType];
        const centerY = waveHeights[index];
        const amplitude = waveConfig.amplitude * 0.4;
        const frequency = waveConfig.frequency * 0.02;

        ctx.beginPath();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.shadowColor = color;
        ctx.shadowBlur = amplitude > 10 ? 15 : 5;

        for (let x = 0; x < canvas.width; x++) {
          const y = generateWaveValue(
            x,
            amplitude,
            frequency,
            phaseRef.current[waveType],
            centerY
          );
          const noisyY = addNoise(y, 2);

          if (x === 0) {
            ctx.moveTo(x, noisyY);
          } else {
            ctx.lineTo(x, noisyY);
          }
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        phaseRef.current[waveType] += frequency * 2;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [currentBrainWaves]);

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold text-white">脑波活动</h3>
        <span
          className="px-3 py-1 rounded-full text-sm font-medium"
          style={{ backgroundColor: `${currentStage.color}30`, color: currentStage.color }}
        >
          {currentStage.nameCn}
        </span>
      </div>
      <canvas ref={canvasRef} className="w-full rounded-lg" />
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        {(['delta', 'theta', 'alpha', 'beta'] as const).map((waveType) => (
          <div key={waveType} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: brainWaveColors[waveType], boxShadow: `0 0 8px ${brainWaveColors[waveType]}` }}
            />
            <div>
              <div className="text-xs font-medium text-white">{brainWaveLabels[waveType]}</div>
              <div className="text-[10px] text-slate-400">{brainWaveDescriptions[waveType].split(' - ')[0]}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BrainWaveCanvas;
