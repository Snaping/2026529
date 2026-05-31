
import React, { useRef, useEffect } from 'react';

interface SpectrumVisualizerProps {
  data: Uint8Array;
  isActive: boolean;
  sampleRate: number;
}

const SpectrumVisualizer: React.FC<SpectrumVisualizerProps> = ({ data, isActive, sampleRate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      ctx.clearRect(0, 0, width, height);

      const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
      bgGradient.addColorStop(0, 'rgba(10, 22, 40, 0.9)');
      bgGradient.addColorStop(1, 'rgba(15, 35, 60, 0.9)');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(157, 78, 221, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i < width; i += 50) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let i = 0; i < height; i += 30) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(width, i);
        ctx.stroke();
      }

      const freqLabels = [0, 1000, 2000, 5000, 10000, 20000];
      ctx.fillStyle = 'rgba(157, 78, 221, 0.5)';
      ctx.font = '10px monospace';
      freqLabels.forEach((freq) => {
        const x = (freq / 20000) * width;
        if (x > 0 && x < width - 30) {
          const label = freq >= 1000 ? `${(freq / 1000).toFixed(0)}k` : freq.toString();
          ctx.fillText(label, x, height - 5);
        }
      });

      if (!isActive || data.length === 0) {
        requestAnimationFrame(draw);
        return;
      }

      const bufferLength = data.length;
      const barCount = Math.min(bufferLength, 128);
      const barWidth = width / barCount;

      for (let i = 0; i < barCount; i++) {
        const dataIndex = Math.floor((i / barCount) * bufferLength);
        const value = data[dataIndex];
        const barHeight = (value / 255) * height * 0.9;
        const x = i * barWidth;
        const y = height - barHeight;

        const barGradient = ctx.createLinearGradient(x, y, x, height);
        const hue = 180 + (i / barCount) * 100;
        barGradient.addColorStop(0, `hsla(${hue}, 100%, 60%, 1)`);
        barGradient.addColorStop(0.5, `hsla(${hue}, 100%, 50%, 0.8)`);
        barGradient.addColorStop(1, `hsla(${hue}, 100%, 40%, 0.3)`);

        ctx.fillStyle = barGradient;
        ctx.fillRect(x + 1, y, barWidth - 2, barHeight);

        ctx.shadowColor = `hsl(${hue}, 100%, 50%)`;
        ctx.shadowBlur = 8;
        ctx.fillRect(x + 1, y, barWidth - 2, barHeight);
        ctx.shadowBlur = 0;

        if (barHeight > 10) {
          const peakY = y - 2;
          ctx.fillStyle = `hsla(${hue}, 100%, 80%, 0.9)`;
          ctx.fillRect(x + 1, peakY, barWidth - 2, 2);
        }
      }

      requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [data, isActive, sampleRate]);

  return (
    <div className="relative w-full h-64 rounded-xl overflow-hidden border border-purple-500/20">
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute top-2 left-3 text-purple-400/70 text-xs font-mono">
        频谱 (Spectrum)
      </div>
    </div>
  );
};

export default SpectrumVisualizer;
