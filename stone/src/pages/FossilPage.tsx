import { useEffect, useRef, useCallback } from "react";
import { useFossilStore } from "@/store/animation";
import { fossilStages } from "@/data/stages";
import Navbar from "@/components/Navbar";
import Timeline from "@/components/Timeline";
import AnimationPlayer from "@/components/AnimationPlayer";
import KnowledgeCard from "@/components/KnowledgeCard";
import ParticleBackground from "@/components/ParticleBackground";

interface Particle {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speed: number;
  drift: number;
  angle: number;
  color?: string;
  life?: number;
  maxLife?: number;
}

function CanvasAnimation({ stage, isPlaying }: { stage: number; isPlaying: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const timeRef = useRef(0);
  const creatureYRef = useRef(0.15);
  const sedimentHeightRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const initParticles = useCallback(
    (w: number, h: number, count: number, opts?: Partial<Particle>) => {
      return Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        size: 1 + Math.random() * 2,
        opacity: 0.2 + Math.random() * 0.5,
        speed: 0.3 + Math.random() * 0.8,
        drift: 0.2 + Math.random() * 0.5,
        angle: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 100 + Math.random() * 200,
        ...opts,
      }));
    },
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    creatureYRef.current = 0.15;
    sedimentHeightRef.current = 0;
    particlesRef.current = [];
    timeRef.current = 0;

    const w = canvas.width;
    const h = canvas.height;

    if (stage === 0) {
      particlesRef.current = initParticles(w, h, 40, {
        speed: 0.1 + Math.random() * 0.3,
        opacity: 0.1 + Math.random() * 0.2,
      });
    } else if (stage === 1) {
      particlesRef.current = initParticles(w, w * 0.3, 60, {
        y: Math.random() * h * 0.3,
        speed: 0.5 + Math.random() * 1.2,
        size: 1.5 + Math.random() * 2.5,
        opacity: 0.3 + Math.random() * 0.4,
        color: `rgb(${180 + Math.random() * 40},${140 + Math.random() * 40},${80 + Math.random() * 30})`,
      });
    } else if (stage === 3) {
      particlesRef.current = initParticles(w, h, 50, {
        speed: 0.2 + Math.random() * 0.5,
        size: 1 + Math.random() * 3,
        opacity: 0.4 + Math.random() * 0.4,
        color: `rgb(${200 + Math.random() * 55},${140 + Math.random() * 60},${20 + Math.random() * 40})`,
      });
    } else if (stage === 5) {
      particlesRef.current = [];
      for (let i = 0; i < 80; i++) {
        particlesRef.current.push({
          x: Math.random() * w,
          y: -Math.random() * h,
          size: 0.5 + Math.random() * 1.5,
          opacity: 0.2 + Math.random() * 0.3,
          speed: 2 + Math.random() * 3,
          drift: 1 + Math.random() * 2,
          angle: 0,
        });
      }
    }

    const drawTrilobite = (
      cx: number,
      cy: number,
      scale: number,
      color: string,
      compression: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale * compression);

      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 18, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(0, -18, 20, 12, 0, Math.PI, 0);
      ctx.fillStyle = color;
      ctx.fill();

      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 8, -8);
        ctx.lineTo(i * 8, 16);
        ctx.strokeStyle = "rgba(0,0,0,0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.ellipse(0, -8, 20, 10, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.lineWidth = 0.5;
      ctx.stroke();

      ctx.restore();
    };

    const drawWaterSurface = (t: number) => {
      ctx.beginPath();
      ctx.moveTo(0, h * 0.12);
      for (let x = 0; x <= w; x += 4) {
        const y =
          h * 0.12 +
          Math.sin(x * 0.02 + t * 0.03) * 4 +
          Math.sin(x * 0.01 + t * 0.02) * 6;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, 0, 0, h * 0.12);
      grad.addColorStop(0, "rgba(10,30,50,0.9)");
      grad.addColorStop(1, "rgba(20,50,80,0.6)");
      ctx.fillStyle = grad;
      ctx.fill();
    };

    const drawSedimentLayers = (totalHeight: number, t: number) => {
      const layerColors = [
        "#8B7355",
        "#7A6548",
        "#6B5638",
        "#5C4729",
        "#4D3820",
        "#3D2A1A",
      ];
      const layerCount = 6;
      const layerH = totalHeight / layerCount;

      for (let i = 0; i < layerCount; i++) {
        const yBase = h - totalHeight + i * layerH;
        ctx.beginPath();
        ctx.moveTo(0, yBase);
        for (let x = 0; x <= w; x += 3) {
          const y = yBase + Math.sin(x * 0.015 + i + t * 0.005) * 2;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, yBase + layerH + 4);
        for (let x = w; x >= 0; x -= 3) {
          const y = yBase + layerH + Math.sin(x * 0.015 + i + 1 + t * 0.005) * 2;
          ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = layerColors[i % layerColors.length];
        ctx.fill();
      }
    };

    const drawPressureArrows = (t: number) => {
      ctx.save();
      const arrowCount = 5;
      for (let i = 0; i < arrowCount; i++) {
        const ax = w * (0.15 + i * 0.17);
        const ay = h * 0.05 + Math.sin(t * 0.05 + i) * 5;
        const arrowLen = 30 + Math.sin(t * 0.08 + i * 0.5) * 8;

        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax, ay + arrowLen);
        ctx.strokeStyle = "rgba(200,160,80,0.6)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(ax - 6, ay + arrowLen - 8);
        ctx.lineTo(ax, ay + arrowLen);
        ctx.lineTo(ax + 6, ay + arrowLen - 8);
        ctx.strokeStyle = "rgba(200,160,80,0.6)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawMineralGlow = (cx: number, cy: number, t: number) => {
      const glowRadius = 60 + Math.sin(t * 0.04) * 10;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius);
      grad.addColorStop(0, "rgba(212,162,78,0.3)");
      grad.addColorStop(0.5, "rgba(212,162,78,0.1)");
      grad.addColorStop(1, "rgba(212,162,78,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(cx - glowRadius, cy - glowRadius, glowRadius * 2, glowRadius * 2);
    };

    const drawCrystal = (x: number, y: number, size: number) => {
      ctx.beginPath();
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size * 0.3, y);
      ctx.lineTo(x, y + size * 0.2);
      ctx.lineTo(x - size * 0.3, y);
      ctx.closePath();
      ctx.fillStyle = "rgba(212,162,78,0.5)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,200,100,0.6)";
      ctx.lineWidth = 0.5;
      ctx.stroke();
    };

    const drawMountain = (t: number, uplift: number) => {
      const peakH = h * 0.3 * uplift;
      const baseY = h * 0.7;

      ctx.beginPath();
      ctx.moveTo(w * 0.1, baseY);
      ctx.lineTo(w * 0.35, baseY - peakH);
      ctx.lineTo(w * 0.5, baseY - peakH * 0.7);
      ctx.lineTo(w * 0.7, baseY - peakH * 0.9);
      ctx.lineTo(w * 0.9, baseY);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, baseY - peakH, 0, baseY);
      grad.addColorStop(0, "#4a3828");
      grad.addColorStop(0.5, "#3d2a1a");
      grad.addColorStop(1, "#2a1c12");
      ctx.fillStyle = grad;
      ctx.fill();

      if (uplift > 0.5) {
        ctx.beginPath();
        ctx.moveTo(w * 0.35, baseY - peakH);
        ctx.lineTo(w * 0.38, baseY - peakH + 10);
        ctx.lineTo(w * 0.32, baseY - peakH + 8);
        ctx.closePath();
        ctx.fillStyle = "rgba(220,220,230,0.6)";
        ctx.fill();
      }

      const fossilLayerY = baseY - peakH * 0.4;
      ctx.beginPath();
      for (let x = w * 0.2; x <= w * 0.8; x += 3) {
        const y =
          fossilLayerY + Math.sin(x * 0.02 + t * 0.01) * 3 * uplift;
        if (x === w * 0.2) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(212,162,78,${0.3 + uplift * 0.5})`;
      ctx.lineWidth = 3;
      ctx.stroke();

      const glowGrad = ctx.createLinearGradient(
        w * 0.2,
        fossilLayerY - 10,
        w * 0.8,
        fossilLayerY + 10
      );
      glowGrad.addColorStop(0, "rgba(212,162,78,0)");
      glowGrad.addColorStop(0.5, `rgba(212,162,78,${0.1 * uplift})`);
      glowGrad.addColorStop(1, "rgba(212,162,78,0)");
      ctx.fillStyle = glowGrad;
      ctx.fillRect(w * 0.2, fossilLayerY - 15, w * 0.6, 30);
    };

    const drawRockSurface = (t: number, erosion: number) => {
      const surfaceY = h * 0.35;

      ctx.beginPath();
      ctx.moveTo(0, surfaceY);
      for (let x = 0; x <= w; x += 2) {
        const noise =
          Math.sin(x * 0.03 + 1) * 8 +
          Math.sin(x * 0.07) * 4 +
          Math.sin(x * 0.02 + t * 0.01) * 3;
        const eroded = erosion * Math.sin(x * 0.05 + 2) * 15;
        ctx.lineTo(x, surfaceY + noise + eroded);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, surfaceY - 20, 0, h);
      grad.addColorStop(0, "#6B5638");
      grad.addColorStop(0.3, "#5C4729");
      grad.addColorStop(0.7, "#3D2A1A");
      grad.addColorStop(1, "#1e1510");
      ctx.fillStyle = grad;
      ctx.fill();

      for (let i = 0; i < 4; i++) {
        const ly = surfaceY + (h - surfaceY) * (0.15 + i * 0.22);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const y = ly + Math.sin(x * 0.02 + i * 2) * 3;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(90,70,45,${0.3 - i * 0.05})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    const animate = () => {
      if (isPlayingRef.current) {
        timeRef.current++;
      }
      const t = timeRef.current;
      const cw = canvas!.width;
      const ch = canvas!.height;
      ctx.clearRect(0, 0, cw, ch);

      switch (stage) {
        case 0: {
          const waterGrad = ctx.createLinearGradient(0, 0, 0, ch);
          waterGrad.addColorStop(0, "#0a1e32");
          waterGrad.addColorStop(0.3, "#0d2840");
          waterGrad.addColorStop(0.7, "#081a2e");
          waterGrad.addColorStop(1, "#050f1a");
          ctx.fillStyle = waterGrad;
          ctx.fillRect(0, 0, cw, ch);

          drawWaterSurface(t);

          if (isPlayingRef.current) {
            for (const p of particlesRef.current) {
              p.angle += 0.01;
              p.x += Math.sin(p.angle) * p.drift * 0.3;
              p.y += p.speed * 0.15;
              if (p.y > ch) {
                p.y = ch * 0.15;
                p.x = Math.random() * cw;
              }
            }
          }
          for (const p of particlesRef.current) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(100,160,200,${p.opacity})`;
            ctx.fill();
          }

          if (isPlayingRef.current && creatureYRef.current < 0.6) {
            creatureYRef.current += 0.0008;
          }
          const cx = cw * 0.5;
          const cy = ch * creatureYRef.current;
          const creatureGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60);
          creatureGlow.addColorStop(0, "rgba(150,180,210,0.15)");
          creatureGlow.addColorStop(1, "rgba(150,180,210,0)");
          ctx.fillStyle = creatureGlow;
          ctx.fillRect(cx - 60, cy - 60, 120, 120);

          drawTrilobite(cx, cy, 1.5, "rgba(180,170,150,0.7)", 1);
          break;
        }

        case 1: {
          ctx.fillStyle = "#0d1a2a";
          ctx.fillRect(0, 0, cw, ch);

          if (isPlayingRef.current && sedimentHeightRef.current < ch * 0.55) {
            sedimentHeightRef.current += 0.5;
          }
          drawSedimentLayers(sedimentHeightRef.current, t);

          if (isPlayingRef.current) {
            for (const p of particlesRef.current) {
              p.y += p.speed;
              p.x += Math.sin(t * 0.02 + p.angle) * 0.5;
              if (p.y > ch) {
                p.y = -5;
                p.x = Math.random() * cw;
              }
            }
          }
          for (const p of particlesRef.current) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color || "rgba(180,140,80,0.4)";
            ctx.fill();
          }

          const fossilY = ch * 0.65;
          const coverOpacity = Math.min(0.5, sedimentHeightRef.current / (ch * 0.55) * 0.5);
          drawTrilobite(
            cw * 0.5,
            fossilY,
            1.5,
            `rgba(180,170,150,${0.7 - coverOpacity})`,
            1
          );
          break;
        }

        case 2: {
          ctx.fillStyle = "#1e1510";
          ctx.fillRect(0, 0, cw, ch);

          drawSedimentLayers(ch * 0.85, t);

          drawPressureArrows(t);

          const fossilY = ch * 0.55;
          const compression = Math.max(0.3, 1 - (t % 300) * 0.002);
          drawTrilobite(
            cw * 0.5,
            fossilY,
            1.5,
            "rgba(140,130,110,0.6)",
            compression
          );
          break;
        }

        case 3: {
          ctx.fillStyle = "#1e1510";
          ctx.fillRect(0, 0, cw, ch);

          drawSedimentLayers(ch * 0.85, t);

          const fossilCx = cw * 0.5;
          const fossilCy = ch * 0.55;
          const mineralProgress = Math.min(1, (t % 400) / 400);

          const boneR = 180 - mineralProgress * 60;
          const boneG = 170 - mineralProgress * 60;
          const boneB = 150 - mineralProgress * 80;
          drawTrilobite(
            fossilCx,
            fossilCy,
            1.5,
            `rgba(${boneR},${boneG},${boneB},0.7)`,
            0.4
          );

          drawMineralGlow(fossilCx, fossilCy, t);

          if (isPlayingRef.current) {
            for (const p of particlesRef.current) {
              const dx = fossilCx - p.x;
              const dy = fossilCy - p.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist > 20) {
                p.x += (dx / dist) * p.speed * 0.3;
                p.y += (dy / dist) * p.speed * 0.3;
              }
              if (dist < 5) {
                p.x = Math.random() * cw;
                p.y = Math.random() * ch;
              }
            }
          }
          for (const p of particlesRef.current) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color || "rgba(212,162,78,0.6)";
            ctx.fill();
          }

          const crystalPositions = [
            [fossilCx - 60, fossilCy - 30],
            [fossilCx + 55, fossilCy - 25],
            [fossilCx - 40, fossilCy + 25],
            [fossilCx + 45, fossilCy + 20],
            [fossilCx, fossilCy - 50],
          ];
          for (const [cx, cy] of crystalPositions) {
            const cSize = 6 + Math.sin(t * 0.03 + cx * 0.1) * 2;
            drawCrystal(cx, cy, cSize);
          }
          break;
        }

        case 4: {
          ctx.fillStyle = "#1a1510";
          ctx.fillRect(0, 0, cw, ch);

          const skyGrad = ctx.createLinearGradient(0, 0, 0, ch * 0.4);
          skyGrad.addColorStop(0, "#1a2030");
          skyGrad.addColorStop(1, "#2a2018");
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, cw, ch * 0.4);

          const uplift = Math.min(1, (t % 300) / 300);
          drawMountain(t, uplift);
          break;
        }

        case 5: {
          const skyGrad = ctx.createLinearGradient(0, 0, 0, ch * 0.35);
          skyGrad.addColorStop(0, "#2a2520");
          skyGrad.addColorStop(1, "#3d3025");
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, cw, ch * 0.35);

          const erosion = Math.min(1, (t % 300) / 300);
          drawRockSurface(t, erosion);

          if (isPlayingRef.current) {
            for (const p of particlesRef.current) {
              p.y += p.speed;
              p.x -= p.drift;
              if (p.y > ch || p.x < -10) {
                p.y = -5;
                p.x = Math.random() * cw * 1.2;
              }
            }
          }
          for (const p of particlesRef.current) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 1, p.y + p.size * 4);
            ctx.strokeStyle = `rgba(120,160,200,${p.opacity})`;
            ctx.lineWidth = p.size * 0.5;
            ctx.stroke();
          }

          const fossilRevealY = ch * 0.38 + erosion * 15;
          const revealOpacity = Math.min(0.9, erosion * 1.2);
          drawTrilobite(
            cw * 0.5,
            fossilRevealY,
            1.3,
            `rgba(212,162,78,${revealOpacity})`,
            0.4
          );

          if (erosion > 0.3) {
            drawMineralGlow(cw * 0.5, fossilRevealY, t);
          }
          break;
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [stage, initParticles]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full rounded-lg border border-stone-700/30"
      style={{ aspectRatio: "16/10" }}
    />
  );
}

export default function FossilPage() {
  const {
    currentStage,
    isPlaying,
    togglePlay,
    reset,
    nextStage,
    prevStage,
    setStage,
    totalStages,
    playbackSpeed,
  } = useFossilStore();

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStage >= totalStages - 1) return;

    const interval = setInterval(() => {
      nextStage();
    }, 5000 / playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, currentStage, totalStages, playbackSpeed, nextStage]);

  const stage = fossilStages[currentStage];

  return (
    <div className="geology-bg min-h-screen flex flex-col">
      <Navbar />
      <ParticleBackground color="#d4a24e" count={15} />

      <div className="flex flex-1 pt-16 pb-20">
        <aside className="w-72 shrink-0 border-r border-stone-700/30 bg-stone-900/40 backdrop-blur-sm p-4 overflow-y-auto">
          <h2 className="text-sm font-semibold text-stone-400 mb-4 tracking-wider uppercase">
            化石形成阶段
          </h2>
          <Timeline
            stages={fossilStages}
            currentStage={currentStage}
            onStageClick={setStage}
            accentColor="amber"
          />
        </aside>

        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-medium">
                {stage.subtitle}
              </span>
              <span className="text-xs text-stone-500">{stage.time}</span>
            </div>

            <CanvasAnimation stage={currentStage} isPlaying={isPlaying} />

            <KnowledgeCard
              title={stage.title}
              description={stage.description}
              details={stage.details}
              accentColor="amber"
              time={stage.time}
            />
          </div>
        </main>
      </div>

      <AnimationPlayer
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        onReset={reset}
        onPrev={prevStage}
        onNext={nextStage}
        currentStage={currentStage}
        totalStages={totalStages}
        accentColor="amber"
      />
    </div>
  );
}
