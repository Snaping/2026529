import { useRef, useEffect, useCallback } from 'react';
import { useSimulationStore } from '@/store/simulationStore';
import { Zap } from 'lucide-react';

export default function EnergyFlow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const result = useSimulationStore((s) => s.result);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const windSpeed = useSimulationStore((s) => s.windSpeed);

  const draw = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    ctx.clearRect(0, 0, w, h);

    const rotorRadius = 40;
    const airDensity = 1.225;
    const windPower = 0.5 * airDensity * Math.PI * rotorRadius * rotorRadius * windSpeed * windSpeed * windSpeed + 0.01;

    const stages = [
      { label: '风能', color: '#00E5CC', x: w * 0.15, pct: 1.0 },
      { label: '机械能', color: '#FF6B35', x: w * 0.42, pct: result ? result.totalPower / windPower : 0 },
      { label: '电能', color: '#FFD700', x: w * 0.72, pct: result ? result.electricPower / windPower : 0 },
    ];

    stages.forEach((stage) => {
      const y = h * 0.6;
      const boxW = w * 0.2;
      const boxH = h * 0.35;

      ctx.fillStyle = `${stage.color}15`;
      ctx.strokeStyle = `${stage.color}40`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(stage.x - boxW / 2, y - boxH / 2, boxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      const pctFill = Math.min(stage.pct, 1);
      const fillH = boxH * pctFill;
      const gradient = ctx.createLinearGradient(0, y + boxH / 2 - fillH, 0, y + boxH / 2);
      gradient.addColorStop(0, `${stage.color}50`);
      gradient.addColorStop(1, `${stage.color}15`);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(stage.x - boxW / 2, y + boxH / 2 - fillH, boxW, fillH, [0, 0, 8, 8]);
      ctx.fill();

      ctx.fillStyle = '#E8F0FE';
      ctx.font = 'bold 12px Rajdhani, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(stage.label, stage.x, y - boxH / 2 - 4);

      ctx.fillStyle = stage.color;
      ctx.font = 'bold 16px Rajdhani, monospace';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${(pctFill * 100).toFixed(1)}%`, stage.x, y);
    });

    for (let i = 0; i < stages.length - 1; i++) {
      const from = stages[i];
      const to = stages[i + 1];
      const x1 = from.x + w * 0.1 + 4;
      const x2 = to.x - w * 0.1 - 4;
      const y = h * 0.5;

      ctx.strokeStyle = '#1a2a40';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
      ctx.setLineDash([]);

      const numDots = 5;
      for (let d = 0; d < numDots; d++) {
        const phase = ((t * 0.001 * (isRunning ? 1 : 0) + d / numDots) % 1);
        const px = x1 + (x2 - x1) * phase;
        const dotColor = from.color;
        ctx.fillStyle = dotColor;
        ctx.shadowColor = dotColor;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(px, y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      const loss = ((from.pct - to.pct) * 100).toFixed(1);
      ctx.fillStyle = '#FF4488';
      ctx.font = `${Math.max(9, w * 0.022)}px Rajdhani, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`损耗 ${loss}%`, (x1 + x2) / 2, y - 10);

      const arrowX = x2 - 2;
      ctx.fillStyle = to.color;
      ctx.beginPath();
      ctx.moveTo(arrowX + 8, y);
      ctx.lineTo(arrowX, y - 5);
      ctx.lineTo(arrowX, y + 5);
      ctx.closePath();
      ctx.fill();
    }
  }, [result, windSpeed, isRunning]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;

    const getSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return { w: 300, h: 100 };
      const w = Math.max(300, parent.clientWidth || parent.getBoundingClientRect().width);
      const h = Math.max(80, parent.clientHeight || parent.getBoundingClientRect().height);
      return { w, h };
    };

    const resize = () => {
      const { w, h } = getSize();
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    resize();

    const animate = (t: number) => {
      const { w, h } = getSize();
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        resize();
      }
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(ctx, w, h, t);
      ctx.restore();
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement!);

    return () => {
      cancelAnimationFrame(animRef.current);
      ro.disconnect();
    };
  }, [draw]);

  return (
    <div className="glass-panel px-4 py-2 rounded-xl h-full">
      <h2 className="text-sm font-bold text-[#E8F0FE] mb-1 flex items-center gap-2">
        <Zap size={14} className="text-[#FFD700]" />
        风能转化过程
      </h2>
      <div className="relative w-full h-[calc(100%-1.25rem)]">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>
    </div>
  );
}
