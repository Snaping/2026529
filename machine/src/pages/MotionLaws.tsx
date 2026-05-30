import { useRef, useCallback, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import type { MotionLawType } from '@/utils/motionLaws';
import { MOTION_LAWS, calcDisplacement, generateCurveData } from '@/utils/motionLaws';
import { drawGrid, drawCircle, drawLine, drawRect, drawCurve, drawLabel, clearCanvas } from '@/utils/canvasRenderer';
import { useAnimation } from '@/hooks/useAnimation';

const LAW_COLORS: Record<MotionLawType, string> = {
  uniform: '#4a9eff',
  parabolic: '#22c55e',
  harmonic: '#e94560',
  cycloidal: '#a855f7',
  polynomial5: '#f59e0b',
};

function CurveCanvas({ laws, curveType, rise, omega, delta0 }: {
  laws: MotionLawType[];
  curveType: 's' | 'v' | 'a';
  rise: number;
  omega: number;
  delta0: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;

    ctx.fillStyle = '#0d0d1a';
    ctx.fillRect(0, 0, w, h);
    drawGrid(ctx, w, h, 20, '#1a1a3a');

    const padX = 45;
    const padY = 12;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;

    ctx.strokeStyle = '#2a2a5a';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(padX, padY + plotH / 2);
    ctx.lineTo(w - padX, padY + plotH / 2);
    ctx.stroke();

    if (laws.length === 0) return;

    let maxVal = 0.001;
    const allRawData: Record<string, Array<{ t: number; s: number; v: number; a: number }>> = {};
    laws.forEach((law) => {
      const data = generateCurveData(law, rise, omega, delta0, 200);
      allRawData[law] = data;
      data.forEach((d) => {
        maxVal = Math.max(maxVal, Math.abs(d[curveType]));
      });
    });

    laws.forEach((law) => {
      const data = allRawData[law];
      const points = data.map((d, i) => ({
        x: padX + (i / (data.length - 1)) * plotW,
        y: padY + plotH / 2 - (d[curveType] / maxVal) * (plotH / 2 - 4),
      }));
      drawCurve(ctx, points, LAW_COLORS[law], 2);
    });

    const labels: Record<string, string> = { s: '位移 s-t', v: '速度 v-t', a: '加速度 a-t' };
    ctx.font = "11px 'Noto Sans SC', sans-serif";
    ctx.fillStyle = '#888';
    ctx.textAlign = 'left';
    ctx.fillText(labels[curveType], padX + 4, padY + 12);

    laws.forEach((law, i) => {
      ctx.fillStyle = LAW_COLORS[law];
      ctx.fillText(MOTION_LAWS.find((l) => l.id === law)?.nameEn || '', padX + 4 + i * 70, padY + 24);
    });
  }, [laws, curveType, rise, omega, delta0]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => {
      draw();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [draw]);

  return (
    <div ref={containerRef} className="w-full h-full">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}

export default function MotionLaws() {
  const animCanvasRef = useRef<HTMLCanvasElement>(null);
  const animContainerRef = useRef<HTMLDivElement>(null);
  const [selectedLaws, setSelectedLaws] = useState<MotionLawType[]>(['harmonic', 'cycloidal']);
  const [isPlaying, setIsPlaying] = useState(true);
  const progressRef = useRef(0);
  const [rise] = useState(40);
  const [delta0] = useState(Math.PI);
  const omega = 2;

  const toggleLaw = (law: MotionLawType) => {
    setSelectedLaws((prev) => {
      if (prev.includes(law)) {
        return prev.filter((l) => l !== law);
      }
      return [...prev, law];
    });
  };

  const drawAnimation = useCallback(() => {
    const canvas = animCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;

    clearCanvas(ctx, w, h);
    drawGrid(ctx, w, h, 25, '#1a1a3a');

    const barX = 60;
    const barH = h - 80;
    const barW = 30;
    const barY = 40;
    const n = selectedLaws.length;

    drawRect(ctx, barX - 2, barY, barW + 4, barH, '#2a2a5a', '#1a1a3a');

    const lawSpacing = Math.min(80, (w - 160) / Math.max(n, 1));
    selectedLaws.forEach((law, i) => {
      const s = calcDisplacement(law, progressRef.current, rise);
      const sNorm = s / rise;
      const x = 150 + i * lawSpacing;
      const baseY = barY + barH;
      const followerY = baseY - sNorm * barH;

      drawLine(ctx, x, baseY, x, barY - 10, '#3a3a5a', 1);
      drawRect(ctx, x - 15, followerY - 10, 30, 20, LAW_COLORS[law], `${LAW_COLORS[law]}30`);
      drawLine(ctx, x, followerY - 10, x, barY - 10, '#c4c4c4', 1.5);

      ctx.font = "10px 'Noto Sans SC', sans-serif";
      ctx.fillStyle = LAW_COLORS[law];
      ctx.textAlign = 'center';
      ctx.fillText(MOTION_LAWS.find((l) => l.id === law)?.nameEn || '', x, h - 15);
    });

    const progressY = h - 35;
    drawRect(ctx, 40, progressY, w - 80, 6, '#2a2a5a', '#1a1a3a');
    const primaryColor = LAW_COLORS[selectedLaws[0]] || '#e94560';
    drawRect(ctx, 40, progressY, (w - 80) * progressRef.current, 6, primaryColor, `${primaryColor}80`);
    drawCircle(ctx, 40 + (w - 80) * progressRef.current, progressY + 3, 5, '#ffffff', primaryColor, 2);

    drawLabel(ctx, `t/T = ${(progressRef.current * 100).toFixed(0)}%`, w / 2, 20, '#888', 12);
  }, [selectedLaws, rise]);

  useAnimation((_time, dt) => {
    if (!isPlaying || selectedLaws.length === 0) return;
    progressRef.current += dt * 0.3;
    if (progressRef.current > 1) progressRef.current = 0;
    drawAnimation();
  }, isPlaying && selectedLaws.length > 0);

  useEffect(() => {
    drawAnimation();
  }, [drawAnimation, selectedLaws]);

  const handleReset = () => {
    progressRef.current = 0;
    setIsPlaying(false);
    drawAnimation();
  };

  const activeLaw = MOTION_LAWS.find((l) => l.id === selectedLaws[0]);

  return (
    <div className="min-h-screen pt-16 bg-mech-bg">
      <div className="flex h-[calc(100vh-4rem)]">
        <aside className="w-72 border-r border-white/5 bg-mech-dark/50 p-6 space-y-5 overflow-y-auto flex-shrink-0">
          <div>
            <h2 className="font-orbitron text-lg font-semibold text-white mb-1">运动规律分析</h2>
            <p className="text-mech-silver/50 text-xs">Motion Law Analysis</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-mech-silver/70">选择运动规律（可多选）</label>
            <div className="space-y-1.5">
              {MOTION_LAWS.map((law) => (
                <button
                  key={law.id}
                  onClick={() => toggleLaw(law.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                    selectedLaws.includes(law.id)
                      ? 'bg-white/10 text-white'
                      : 'bg-white/3 text-mech-silver/50 hover:bg-white/5'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: selectedLaws.includes(law.id) ? LAW_COLORS[law.id] : '#333' }}
                  />
                  <span className="font-medium">{law.name}</span>
                  <span className="text-xs text-mech-silver/40 ml-auto">{law.nameEn}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-mech-orange/20 text-mech-orange hover:bg-mech-orange/30 transition-colors font-medium text-sm"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? '暂停' : '播放'}
            </button>
            <button
              onClick={handleReset}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 text-mech-silver/70 hover:bg-white/10 transition-colors text-sm"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {activeLaw && (
            <div className="space-y-3 pt-2 border-t border-white/5">
              <h3 className="text-sm font-medium text-white">{activeLaw.name}</h3>
              <p className="text-xs text-mech-silver/60 leading-relaxed">{activeLaw.description}</p>
              <div className="space-y-2 text-xs">
                <div className="bg-white/3 rounded-lg px-3 py-2">
                  <span className="text-mech-silver/50">位移: </span>
                  <span className="text-blue-400 font-mono">{activeLaw.sFormula}</span>
                </div>
                <div className="bg-white/3 rounded-lg px-3 py-2">
                  <span className="text-mech-silver/50">速度: </span>
                  <span className="text-green-400 font-mono">{activeLaw.vFormula}</span>
                </div>
                <div className="bg-white/3 rounded-lg px-3 py-2">
                  <span className="text-mech-silver/50">加速度: </span>
                  <span className="text-mech-orange font-mono">{activeLaw.aFormula}</span>
                </div>
              </div>
            </div>
          )}
        </aside>

        <main className="flex-1 flex flex-col min-w-0">
          <div ref={animContainerRef} className="h-[280px] border-b border-white/5">
            <canvas ref={animCanvasRef} className="w-full h-full" />
          </div>
          <div className="flex-1 grid grid-rows-3 divide-y divide-white/5 min-h-0">
            <CurveCanvas laws={selectedLaws} curveType="s" rise={rise} omega={omega} delta0={delta0} />
            <CurveCanvas laws={selectedLaws} curveType="v" rise={rise} omega={omega} delta0={delta0} />
            <CurveCanvas laws={selectedLaws} curveType="a" rise={rise} omega={omega} delta0={delta0} />
          </div>
        </main>
      </div>
    </div>
  );
}
