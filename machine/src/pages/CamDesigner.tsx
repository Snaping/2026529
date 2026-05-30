import { useRef, useCallback, useEffect, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import type { CamParams, FollowerType, CamMotionLaw } from '@/utils/camProfile';
import { camFollowerDisplacement, generateCamProfile, generateRollerProfile, generateFlatFollowerProfile } from '@/utils/camProfile';
import { drawGrid, drawCircle, drawLine, drawPivot, drawRect, drawCurve, drawLabel, drawFilledPath, clearCanvas } from '@/utils/canvasRenderer';
import { useAnimation } from '@/hooks/useAnimation';

const MOTION_LAW_OPTIONS: Array<{ value: CamMotionLaw; label: string }> = [
  { value: 'uniform', label: '等速运动' },
  { value: 'parabolic', label: '等加速等减速' },
  { value: 'harmonic', label: '简谐运动' },
  { value: 'cycloidal', label: '摆线运动' },
  { value: 'polynomial5', label: '五次多项式' },
];

const FOLLOWER_OPTIONS: Array<{ value: FollowerType; label: string }> = [
  { value: 'knife', label: '尖底从动件' },
  { value: 'roller', label: '滚子从动件' },
  { value: 'flat', label: '平底从动件' },
];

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
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </div>
  );
}

export default function CamDesigner() {
  const camCanvasRef = useRef<HTMLCanvasElement>(null);
  const curveCanvasRef = useRef<HTMLCanvasElement>(null);
  const [params, setParams] = useState<CamParams>({
    baseRadius: 50,
    offset: 0,
    rollerRadius: 15,
    followerType: 'roller',
    riseAngle: 120,
    dwellAngle1: 30,
    returnAngle: 120,
    dwellAngle2: 90,
    rise: 40,
    riseLaw: 'harmonic',
    returnLaw: 'harmonic',
  });
  const [isPlaying, setIsPlaying] = useState(true);
  const [camAngle, setCamAngle] = useState(0);
  const angleRef = useRef(0);

  const updateParam = <K extends keyof CamParams>(key: K, value: CamParams[K]) => {
    setParams((p) => ({ ...p, [key]: value }));
  };

  const totalAngle = params.riseAngle + params.dwellAngle1 + params.returnAngle + params.dwellAngle2;

  const drawCam = useCallback(() => {
    const canvas = camCanvasRef.current;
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

    clearCanvas(ctx, w, h);
    drawGrid(ctx, w, h, 25, '#1a1a3a');

    const scale = Math.min(w, h) / 350;
    const cx = w / 2;
    const cy = h / 2;

    const theoreticalProfile = generateCamProfile(params, 360);
    let displayProfile = theoreticalProfile;

    if (params.followerType === 'roller') {
      displayProfile = generateRollerProfile(theoreticalProfile, params.rollerRadius);
    }

    const rotatedProfile = displayProfile.map((p) => {
      const cos = Math.cos(-angleRef.current);
      const sin = Math.sin(-angleRef.current);
      return {
        x: cx + (p.x * cos - p.y * sin) * scale,
        y: cy + (p.x * sin + p.y * cos) * scale,
      };
    });

    drawFilledPath(ctx, rotatedProfile, '#0f346040', '#4a9eff');

    const s = camFollowerDisplacement(angleRef.current, params);
    const s0 = Math.sqrt(Math.max(0.001, params.baseRadius * params.baseRadius - params.offset * params.offset));
    const followerBaseY = cy - (s0) * scale;
    const followerY = followerBaseY - s * scale;

    drawCircle(ctx, cx, cy, 4, '#e94560', '#e94560');

    if (params.followerType === 'roller') {
      drawCircle(ctx, cx, followerY - params.rollerRadius * scale, params.rollerRadius * scale, '#22c55e', '#22c55e20', 2);
      drawLine(ctx, cx, followerY - params.rollerRadius * scale, cx, cy - 80 * scale, '#c4c4c4', 2);
    } else if (params.followerType === 'flat') {
      const flatW = 40 * scale;
      drawRect(ctx, cx - flatW / 2, followerY - 3 * scale, flatW, 6 * scale, '#22c55e', '#22c55e20');
      drawLine(ctx, cx, followerY, cx, cy - 80 * scale, '#c4c4c4', 2);
    } else {
      drawLine(ctx, cx, followerY, cx, cy - 80 * scale, '#c4c4c4', 2);
      drawCircle(ctx, cx, followerY, 3 * scale, '#22c55e', '#22c55e', 1);
    }

    drawCircle(ctx, cx, cy, params.baseRadius * scale, '#ffffff10', undefined, 0.5);

    drawLabel(ctx, `δ = ${((angleRef.current * 180) / Math.PI).toFixed(0)}°`, 50, 20, '#e94560', 12);
    drawLabel(ctx, `s = ${s.toFixed(1)}`, 50, 38, '#22c55e', 12);
  }, [params]);

  const drawDisplacementCurve = useCallback(() => {
    const canvas = curveCanvasRef.current;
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

    const padX = 50;
    const padY = 20;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;
    const totalRad = (totalAngle / 180) * Math.PI;

    ctx.strokeStyle = '#2a2a5a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, padY + plotH);
    ctx.lineTo(w - padX, padY + plotH);
    ctx.stroke();

    const steps = 360;
    const points: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= steps; i++) {
      const delta = (i / steps) * totalRad;
      const s = camFollowerDisplacement(delta, params);
      points.push({
        x: padX + (i / steps) * plotW,
        y: padY + plotH - (s / Math.max(params.rise, 1)) * plotH,
      });
    }
    drawCurve(ctx, points, '#e94560', 2);

    const curIdx = Math.floor((angleRef.current / totalRad) * steps);
    const clampedIdx = Math.min(Math.max(curIdx, 0), steps);
    if (points[clampedIdx]) {
      drawCircle(ctx, points[clampedIdx].x, points[clampedIdx].y, 5, '#ffffff', '#e94560', 2);
    }

    ctx.font = "11px 'Noto Sans SC', sans-serif";
    ctx.fillStyle = '#e94560';
    ctx.textAlign = 'left';
    ctx.fillText('s-δ 位移曲线', padX + 4, padY + 14);

    ctx.fillStyle = '#555';
    ctx.textAlign = 'center';
    ctx.fillText('0°', padX, h - 4);
    ctx.fillText(`${totalAngle}°`, w - padX, h - 4);
  }, [params, totalAngle]);

  useAnimation((_time, dt) => {
    if (!isPlaying) return;
    const totalRad = (totalAngle / 180) * Math.PI;
    const rpm = 30;
    const omega = (rpm * 2 * Math.PI) / 60;
    angleRef.current += omega * dt;
    if (angleRef.current > totalRad) {
      angleRef.current -= totalRad;
    }
    setCamAngle(angleRef.current);
    drawCam();
    drawDisplacementCurve();
  }, isPlaying);

  useEffect(() => {
    drawCam();
    drawDisplacementCurve();
  }, [drawCam, drawDisplacementCurve, params]);

  const handleReset = () => {
    angleRef.current = 0;
    setCamAngle(0);
    setIsPlaying(false);
    drawCam();
    drawDisplacementCurve();
  };

  return (
    <div className="min-h-screen pt-16 bg-mech-bg">
      <div className="flex h-[calc(100vh-4rem)]">
        <aside className="w-80 border-r border-white/5 bg-mech-dark/50 p-6 space-y-5 overflow-y-auto flex-shrink-0">
          <div>
            <h2 className="font-orbitron text-lg font-semibold text-white mb-1">凸轮机构设计器</h2>
            <p className="text-mech-silver/50 text-xs">Cam Mechanism Designer</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-mech-silver/70">从动件类型</label>
            <div className="flex gap-2">
              {FOLLOWER_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => updateParam('followerType', value)}
                  className={`flex-1 py-1.5 text-xs rounded-lg transition-colors ${
                    params.followerType === value
                      ? 'bg-mech-orange/20 text-mech-orange border border-mech-orange/30'
                      : 'bg-white/5 text-mech-silver/60 border border-white/5 hover:bg-white/10'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <ParamSlider label="基圆半径" value={params.baseRadius} min={20} max={100} step={1} onChange={(v) => updateParam('baseRadius', v)} unit="mm" />
          <ParamSlider label="偏距" value={params.offset} min={0} max={30} step={1} onChange={(v) => updateParam('offset', v)} unit="mm" />
          {params.followerType === 'roller' && (
            <ParamSlider label="滚子半径" value={params.rollerRadius} min={5} max={30} step={1} onChange={(v) => updateParam('rollerRadius', v)} unit="mm" />
          )}
          <ParamSlider label="升程" value={params.rise} min={10} max={80} step={1} onChange={(v) => updateParam('rise', v)} unit="mm" />
          <ParamSlider label="推程角" value={params.riseAngle} min={30} max={180} step={5} onChange={(v) => updateParam('riseAngle', v)} unit="°" />
          <ParamSlider label="远休止角" value={params.dwellAngle1} min={0} max={90} step={5} onChange={(v) => updateParam('dwellAngle1', v)} unit="°" />
          <ParamSlider label="回程角" value={params.returnAngle} min={30} max={180} step={5} onChange={(v) => updateParam('returnAngle', v)} unit="°" />
          <ParamSlider label="近休止角" value={params.dwellAngle2} min={0} max={90} step={5} onChange={(v) => updateParam('dwellAngle2', v)} unit="°" />

          <div className="space-y-2">
            <label className="text-sm text-mech-silver/70">推程运动规律</label>
            <select
              value={params.riseLaw}
              onChange={(e) => updateParam('riseLaw', e.target.value as CamMotionLaw)}
              className="w-full bg-mech-bg border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-mech-orange/50"
            >
              {MOTION_LAW_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-mech-silver/70">回程运动规律</label>
            <select
              value={params.returnLaw}
              onChange={(e) => updateParam('returnLaw', e.target.value as CamMotionLaw)}
              className="w-full bg-mech-bg border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-mech-orange/50"
            >
              {MOTION_LAW_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setIsPlaying(!isPlaying)} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-mech-orange/20 text-mech-orange hover:bg-mech-orange/30 transition-colors font-medium text-sm">
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? '暂停' : '播放'}
            </button>
            <button onClick={handleReset} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 text-mech-silver/70 hover:bg-white/10 transition-colors text-sm">
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="text-xs text-mech-silver/40 pt-2 border-t border-white/5 space-y-1">
            <div>总角度: {totalAngle}°</div>
            <div>当前角度: {((camAngle * 180) / Math.PI).toFixed(1)}°</div>
            <div>从动件位移: {camFollowerDisplacement(camAngle, params).toFixed(2)} mm</div>
          </div>
        </aside>

        <main className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 min-h-0">
            <canvas ref={camCanvasRef} className="w-full h-full" />
          </div>
          <div className="h-[180px] border-t border-white/5">
            <canvas ref={curveCanvasRef} className="w-full h-full" />
          </div>
        </main>
      </div>
    </div>
  );
}
