import { useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useCarnotStore } from '@/store/carnotStore';
import {
  getIsothermalPoints,
  getAdiabaticPoints,
  getPointOnPhase,
  getPhaseInfo,
  type ProcessPhase,
} from '@/utils/thermodynamics';

const PHASES: ProcessPhase[] = ['AB', 'BC', 'CD', 'DA'];
const PHASE_COLORS: Record<ProcessPhase, string> = {
  AB: '#06b6d4',
  BC: '#f59e0b',
  CD: '#06b6d4',
  DA: '#f59e0b',
};
const PHASE_LABELS: Record<ProcessPhase, string> = {
  AB: 'A→B 等温膨胀',
  BC: 'B→C 绝热膨胀',
  CD: 'C→D 等温压缩',
  DA: 'D→A 绝热压缩',
};

export default function PVDiagram() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const {
    T_H,
    T_C,
    cycle,
    currentPhase,
    phaseProgress,
    isPlaying,
    animationSpeed,
    setPhase,
    setPhaseProgress,
    togglePlay,
    setPlaying,
    setAnimationSpeed,
    resetAnimation,
  } = useCarnotStore();

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = devicePixelRatio || 1;
    const W = canvas.width / dpr;
    const H = canvas.height / dpr;

    ctx.save();
    ctx.scale(dpr, dpr);

    const pad = { top: 50, right: 50, bottom: 60, left: 80 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const allV = [cycle.A.V, cycle.B.V, cycle.C.V, cycle.D.V];
    const allP = [cycle.A.P, cycle.B.P, cycle.C.P, cycle.D.P];
    const vMin = Math.min(...allV) * 0.85;
    const vMax = Math.max(...allV) * 1.15;
    const pMin = Math.min(...allP) * 0.85;
    const pMax = Math.max(...allP) * 1.15;

    const toX = (v: number) => pad.left + ((v - vMin) / (vMax - vMin)) * plotW;
    const toY = (p: number) => pad.top + plotH - ((p - pMin) / (pMax - pMin)) * plotH;

    ctx.fillStyle = '#0a0e1a';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(30,58,95,0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) {
      const x = pad.left + (plotW / 10) * i;
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();
      const y = pad.top + (plotH / 10) * i;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(30,58,95,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + plotH);
    ctx.lineTo(pad.left + plotW, pad.top + plotH);
    ctx.stroke();

    ctx.font = '14px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('V (m³)', pad.left + plotW / 2, H - 12);
    ctx.save();
    ctx.translate(16, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('P (Pa)', 0, 0);
    ctx.restore();

    const getPoints = (phase: ProcessPhase) => {
      switch (phase) {
        case 'AB':
          return getIsothermalPoints(cycle.A.V, cycle.B.V, T_H, 100);
        case 'BC':
          return getAdiabaticPoints(cycle.B.V, cycle.C.V, cycle.B.V, cycle.B.P, 100);
        case 'CD':
          return getIsothermalPoints(cycle.C.V, cycle.D.V, T_C, 100);
        case 'DA':
          return getAdiabaticPoints(cycle.D.V, cycle.A.V, cycle.D.V, cycle.D.P, 100);
      }
    };

    PHASES.forEach((phase) => {
      const pts = getPoints(phase);
      const isCurrent = phase === currentPhase;
      const alpha = isCurrent ? 1 : 0.3;
      const lw = isCurrent ? 3 : 1.5;
      const endIdx = isCurrent
        ? Math.min(Math.floor(phaseProgress * (pts.length - 1)) + 1, pts.length)
        : pts.length;
      const drawPts = pts.slice(0, endIdx);

      ctx.strokeStyle = PHASE_COLORS[phase];
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lw;
      ctx.beginPath();
      drawPts.forEach((pt, i) => {
        const x = toX(pt.V);
        const y = toY(pt.P);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.globalAlpha = 1;
    });

    const pt = getPointOnPhase(currentPhase, phaseProgress, cycle);
    const px = toX(pt.V);
    const py = toY(pt.P);
    const t = performance.now() / 600;
    const pulse = 6 + Math.sin(t) * 3;
    const grad = ctx.createRadialGradient(px, py, 0, px, py, pulse * 3);
    grad.addColorStop(0, PHASE_COLORS[currentPhase]);
    grad.addColorStop(0.5, PHASE_COLORS[currentPhase] + '66');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, pulse * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '13px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    (['A', 'B', 'C', 'D'] as const).forEach((label) => {
      const s = cycle[label];
      const x = toX(s.V);
      const y = toY(s.P);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 13px "JetBrains Mono", monospace';
      ctx.fillText(label, x + 8, y - 14);
      ctx.fillStyle = '#64748b';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`V=${s.V.toFixed(2)}, P=${s.P.toFixed(0)}`, x + 8, y + 2);
    });

    ctx.restore();
  }, [cycle, currentPhase, phaseProgress, T_H, T_C]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ro = new ResizeObserver(() => {
      const { width } = container.getBoundingClientRect();
      const dpr = devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = width * 0.6 * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = width * 0.6 + 'px';
      draw();
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [draw]);

  useEffect(() => {
    const animate = () => {
      if (isPlaying) {
        let next = phaseProgress + 0.0008 * animationSpeed;
        if (next >= 1) {
          const idx = PHASES.indexOf(currentPhase);
          const nextPhase = PHASES[(idx + 1) % 4];
          if (nextPhase === 'AB' && idx === 3) {
            setPhase('AB');
            setPhaseProgress(0);
            setPlaying(false);
          } else {
            setPhase(nextPhase);
            setPhaseProgress(next - 1);
          }
        } else {
          setPhaseProgress(next);
        }
      }
      draw();
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, phaseProgress, currentPhase, animationSpeed, draw, setPhase, setPhaseProgress, setPlaying]);

  const info = getPhaseInfo(currentPhase);

  return (
    <div className="w-full flex flex-col items-center gap-3">
      <div ref={containerRef} className="w-full">
        <canvas ref={canvasRef} className="rounded-lg" />
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={togglePlay}
          className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
        >
          {isPlaying ? (
            <Pause size={18} className="text-slate-200" />
          ) : (
            <Play size={18} className="text-slate-200" />
          )}
        </button>
        <button
          onClick={resetAnimation}
          className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
        >
          <RotateCcw size={18} className="text-slate-200" />
        </button>
        <div className="flex items-center gap-1.5 bg-slate-800 rounded-lg border border-slate-700 p-1">
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              onClick={() => setAnimationSpeed(s)}
              className={`px-3 py-1 rounded text-xs font-mono transition-colors ${
                animationSpeed === s
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
      <div className="text-center">
        <h3
          className="text-lg font-semibold"
          style={{
            fontFamily: '"Space Grotesk", sans-serif',
            color: info.color,
          }}
        >
          {PHASE_LABELS[currentPhase]}
        </h3>
        <p className="text-sm text-slate-400 mt-1 font-mono">
          过程 {PHASES.indexOf(currentPhase) + 1}/4 · {Math.round(phaseProgress * 100)}%
        </p>
      </div>
    </div>
  );
}
