import { useRef, useCallback, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useMechStore } from '@/store/useMechStore';
import { sliderDisplacement, sliderVelocity, sliderAcceleration, getCrankPosition, getSliderPosition } from '@/utils/crankKinematics';
import { drawGrid, drawLine, drawPivot, drawRect, drawCircle, drawLabel, drawArrow, clearCanvas, drawCurve } from '@/utils/canvasRenderer';
import { useAnimation } from '@/hooks/useAnimation';

function ParamSlider({ label, value, min, max, step, onChange, unit }: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; unit: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-mech-silver/70">{label}</span>
        <span className="text-mech-orange font-mono">{value.toFixed(step < 1 ? 1 : 0)}{unit}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </div>
  );
}

function CurveCanvas({ data, color, label, height }: {
  data: number[]; color: string; label: string; height: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;

    ctx.fillStyle = '#0d0d1a';
    ctx.fillRect(0, 0, w, h);
    drawGrid(ctx, w, h, 20, '#1a1a3a');

    if (data.length < 2) return;
    const maxVal = Math.max(...data.map(Math.abs), 0.001);
    const padX = 40;
    const padY = 20;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;

    ctx.strokeStyle = '#2a2a5a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, padY + plotH / 2);
    ctx.lineTo(w - padX, padY + plotH / 2);
    ctx.stroke();

    const points = data.map((v, i) => ({
      x: padX + (i / (data.length - 1)) * plotW,
      y: padY + plotH / 2 - (v / maxVal) * (plotH / 2 - 4),
    }));
    drawCurve(ctx, points, color, 2);

    ctx.font = "11px 'Noto Sans SC', sans-serif";
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.fillText(label, padX + 4, padY + 14);
    ctx.fillStyle = '#888';
    ctx.fillText(`max: ${maxVal.toFixed(2)}`, w - padX - 80, padY + 14);

    ctx.fillStyle = '#555';
    ctx.textAlign = 'center';
    ctx.fillText('0°', padX, h - 4);
    ctx.fillText('360°', w - padX, h - 4);
  }, [data, color, label, height]);

  return <canvas ref={canvasRef} className="w-full rounded-lg" style={{ height }} />;
}

export default function CrankSlider() {
  const { crankRadius, rodLength, rpm, crankAngle, isPlaying, setCrankRadius, setRodLength, setRpm, setCrankAngle, togglePlaying, setIsPlaying } = useMechStore();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sData, setSData] = useState<number[]>([]);
  const [vData, setVData] = useState<number[]>([]);
  const [aData, setAData] = useState<number[]>([]);
  const angleRef = useRef(crankAngle);
  const trailRef = useRef<Array<{ x: number; y: number }>>([]);

  const omega = (rpm * 2 * Math.PI) / 60;

  const drawMechanism = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;
    const theta = angleRef.current;

    clearCanvas(ctx, w, h);
    drawGrid(ctx, w, h, 25, '#1a1a3a');

    const cx = w * 0.25;
    const cy = h * 0.5;
    const scale = Math.min(w, h) / 500;

    const r = crankRadius * scale;
    const l = rodLength * scale;

    const crankTip = getCrankPosition(theta, r, cx, cy);
    const sliderY = cy;
    const dy = crankTip.y - sliderY;
    const dxSq = l * l - dy * dy;
    const slider = dxSq > 0
      ? { x: crankTip.x + Math.sqrt(dxSq), y: sliderY }
      : { x: crankTip.x + l, y: sliderY };

    const s = sliderDisplacement(theta, crankRadius, rodLength);
    const sNorm = (s - (rodLength - crankRadius)) / (2 * crankRadius);

    const trailPoint = { x: slider.x, y: slider.y - 30 - sNorm * 60 };
    trailRef.current.push(trailPoint);
    if (trailRef.current.length > 150) trailRef.current.shift();

    if (trailRef.current.length > 1) {
      ctx.setLineDash([3, 3]);
      drawCurve(ctx, trailRef.current, '#e9456030', 1.5);
      ctx.setLineDash([]);
    }

    drawLine(ctx, cx - 10, cy, slider.x + 40, cy, '#3a3a5a', 1);

    const sliderW = 30 * scale;
    const sliderH = 20 * scale;
    drawRect(ctx, slider.x - sliderW / 2, slider.y - sliderH / 2, sliderW, sliderH, '#e94560', '#e9456020');

    drawLine(ctx, cx, cy, crankTip.x, crankTip.y, '#4a9eff', 3);
    drawLine(ctx, crankTip.x, crankTip.y, slider.x, slider.y, '#c4c4c4', 3);

    drawPivot(ctx, cx, cy, 8 * scale);
    drawCircle(ctx, crankTip.x, crankTip.y, 5 * scale, '#4a9eff', '#4a9eff40', 2);
    drawCircle(ctx, slider.x, slider.y, 4 * scale, '#c4c4c4', '#c4c4c420', 2);

    ctx.beginPath();
    ctx.arc(cx, cy, 20 * scale, 0, -theta % (2 * Math.PI), true);
    ctx.strokeStyle = '#e9456080';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    drawLabel(ctx, `${((theta * 180) / Math.PI % 360).toFixed(0)}°`, cx + 30 * scale, cy - 25 * scale, '#e94560', 11);

    const sVal = sliderDisplacement(theta, crankRadius, rodLength);
    const vVal = sliderVelocity(theta, crankRadius, rodLength, omega);
    const aVal = sliderAcceleration(theta, crankRadius, rodLength, omega);

    ctx.font = "12px 'Noto Sans SC', sans-serif";
    ctx.fillStyle = '#4a9eff';
    ctx.textAlign = 'left';
    ctx.fillText(`s = ${sVal.toFixed(1)}`, 15, h - 50);
    ctx.fillStyle = '#22c55e';
    ctx.fillText(`v = ${vVal.toFixed(1)}`, 15, h - 32);
    ctx.fillStyle = '#e94560';
    ctx.fillText(`a = ${aVal.toFixed(1)}`, 15, h - 14);

    drawLabel(ctx, 'O', cx - 15, cy + 15, '#888', 11);
  }, [crankRadius, rodLength, rpm, omega]);

  useAnimation((_time, dt) => {
    if (!isPlaying) return;
    angleRef.current += omega * dt;
    if (angleRef.current > Math.PI * 2) {
      angleRef.current -= Math.PI * 2;
      trailRef.current = [];
    }
    setCrankAngle(angleRef.current);
    drawMechanism();
    updateCurves();
  }, isPlaying);

  const updateCurves = useCallback(() => {
    const steps = 360;
    const sArr: number[] = [];
    const vArr: number[] = [];
    const aArr: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      sArr.push(sliderDisplacement(t, crankRadius, rodLength));
      vArr.push(sliderVelocity(t, crankRadius, rodLength, omega));
      aArr.push(sliderAcceleration(t, crankRadius, rodLength, omega));
    }
    setSData(sArr);
    setVData(vArr);
    setAData(aArr);
  }, [crankRadius, rodLength, omega]);

  useEffect(() => {
    drawMechanism();
    updateCurves();
  }, [drawMechanism, updateCurves]);

  const handleReset = () => {
    angleRef.current = 0;
    trailRef.current = [];
    setCrankAngle(0);
    setIsPlaying(false);
    drawMechanism();
  };

  return (
    <div className="min-h-screen pt-16 bg-mech-bg">
      <div className="flex h-[calc(100vh-4rem)]">
        <aside className="w-72 border-r border-white/5 bg-mech-dark/50 p-6 space-y-6 overflow-y-auto flex-shrink-0">
          <div>
            <h2 className="font-orbitron text-lg font-semibold text-white mb-1">曲轴连杆机构</h2>
            <p className="text-mech-silver/50 text-xs">Crank-Slider Mechanism</p>
          </div>
          <ParamSlider label="曲柄半径" value={crankRadius} min={20} max={120} step={1} onChange={setCrankRadius} unit="mm" />
          <ParamSlider label="连杆长度" value={rodLength} min={80} max={300} step={1} onChange={setRodLength} unit="mm" />
          <ParamSlider label="转速" value={rpm} min={10} max={180} step={1} onChange={setRpm} unit="rpm" />
          <ParamSlider label="角度" value={((crankAngle * 180) / Math.PI) % 360} min={0} max={360} step={1} onChange={(v) => { const rad = (v * Math.PI) / 180; angleRef.current = rad; setCrankAngle(rad); }} unit="°" />
          <div className="flex gap-3">
            <button onClick={togglePlaying} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-mech-orange/20 text-mech-orange hover:bg-mech-orange/30 transition-colors font-medium text-sm">
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? '暂停' : '播放'}
            </button>
            <button onClick={handleReset} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 text-mech-silver/70 hover:bg-white/10 transition-colors text-sm">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 pt-2 border-t border-white/5">
            <h3 className="text-sm font-medium text-mech-silver/60">实时数据</h3>
            <div className="grid grid-cols-1 gap-2 text-sm">
              <div className="flex justify-between bg-white/3 rounded-lg px-3 py-2">
                <span className="text-mech-silver/50">位移 s</span>
                <span className="text-blue-400 font-mono">{sliderDisplacement(crankAngle, crankRadius, rodLength).toFixed(2)}</span>
              </div>
              <div className="flex justify-between bg-white/3 rounded-lg px-3 py-2">
                <span className="text-mech-silver/50">速度 v</span>
                <span className="text-green-400 font-mono">{sliderVelocity(crankAngle, crankRadius, rodLength, omega).toFixed(2)}</span>
              </div>
              <div className="flex justify-between bg-white/3 rounded-lg px-3 py-2">
                <span className="text-mech-silver/50">加速度 a</span>
                <span className="text-mech-orange font-mono">{sliderAcceleration(crankAngle, crankRadius, rodLength, omega).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </aside>
        <main className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 min-h-0">
            <canvas ref={canvasRef} className="w-full h-full" />
          </div>
          <div className="h-[200px] border-t border-white/5 grid grid-cols-3 gap-px bg-white/5">
            <CurveCanvas data={sData} color="#4a9eff" label="位移 s-θ" height={200} />
            <CurveCanvas data={vData} color="#22c55e" label="速度 v-θ" height={200} />
            <CurveCanvas data={aData} color="#e94560" label="加速度 a-θ" height={200} />
          </div>
        </main>
      </div>
    </div>
  );
}
