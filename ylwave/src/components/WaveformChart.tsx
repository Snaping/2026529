
import { useRef, useEffect } from 'react';
import { useSimulationStore } from '@/store/simulationStore';

export function WaveformChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { strainHistory, currentStrain } = useSimulationStore();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const midY = height / 2;

    ctx.fillStyle = 'rgba(10, 10, 30, 0.95)';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(0, 100, 150, 0.3)';
    ctx.lineWidth = 1;
    const gridSize = 20;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(0, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.stroke();

    if (strainHistory.length > 1) {
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, 'rgba(0, 255, 255, 0.3)');
      gradient.addColorStop(0.5, 'rgba(100, 200, 255, 0.8)');
      gradient.addColorStop(1, 'rgba(0, 255, 255, 0.3)');

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.beginPath();

      const step = width / (strainHistory.length - 1);
      strainHistory.forEach((strain, i) => {
        const x = i * step;
        const y = midY - strain * 40;
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      ctx.shadowColor = '#00ffff';
      ctx.shadowBlur = 10;
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.8)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    const glowIntensity = Math.abs(currentStrain) * 50;
    if (glowIntensity > 0.1) {
      ctx.shadowColor = '#00ffff';
      ctx.shadowBlur = glowIntensity * 3;
      ctx.fillStyle = `rgba(0, 255, 255, ${Math.min(glowIntensity, 1)})`;
      ctx.beginPath();
      ctx.arc(width - 20, 20, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }, [strainHistory, currentStrain]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={400}
        height={120}
        className="rounded-lg border border-cyan-500/30"
      />
      <div className="absolute top-2 left-2 text-xs text-cyan-400 font-mono">
        引力波应变 (h)
      </div>
      <div className="absolute bottom-2 right-2 text-xs text-cyan-400/60 font-mono">
        h = {currentStrain.toExponential(3)}
      </div>
    </div>
  );
}
