import { useEffect, useRef, useCallback } from 'react';
import { SIMULATION_CONFIG, type OceanCell, type OceanCurrent, type Particle, type SimulationMode } from '@/types/elnino';
import {
  generateTemperatureData,
  generateOceanCurrents,
  createParticle,
  updateParticle,
  anomalyToColor,
} from '@/utils/oceanDataGenerator';
import { useSimulationStore } from '@/store/useSimulationStore';

interface HeatMapCanvasProps {
  width: number;
  height: number;
}

export default function HeatMapCanvas({ width, height }: HeatMapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const particlesRef = useRef<Particle[]>([]);
  const lastTimeRef = useRef<number>(0);
  const internalTimeRef = useRef<number>(0);

  const {
    mode,
    time: externalTime,
    isPlaying,
    speed,
    showCurrents,
    showParticles,
    showTemperatureLabels,
    setTime,
  } = useSimulationStore();

  const { GRID_WIDTH, GRID_HEIGHT, PARTICLE_COUNT } = SIMULATION_CONFIG;

  const drawHeatmap = useCallback(
    (ctx: CanvasRenderingContext2D, cells: OceanCell[][]) => {
      const cellWidth = width / GRID_WIDTH;
      const cellHeight = height / GRID_HEIGHT;

      for (let y = 0; y < GRID_HEIGHT; y++) {
        for (let x = 0; x < GRID_WIDTH; x++) {
          const cell = cells[y][x];
          const px = x * cellWidth;
          const py = y * cellHeight;

          ctx.fillStyle = anomalyToColor(cell.anomaly);
          ctx.fillRect(px, py, cellWidth + 1, cellHeight + 1);

          if (showTemperatureLabels && x % 8 === 0 && y % 6 === 0) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.font = '10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`${cell.temperature.toFixed(1)}°C`, px + cellWidth / 2, py + cellHeight / 2);
          }
        }
      }
    },
    [width, height, showTemperatureLabels, GRID_WIDTH, GRID_HEIGHT],
  );

  const drawCurrents = useCallback(
    (ctx: CanvasRenderingContext2D, currents: OceanCurrent[][]) => {
      if (!showCurrents) return;

      const cellWidth = width / GRID_WIDTH;
      const cellHeight = height / GRID_HEIGHT;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';

      for (let y = 0; y < GRID_HEIGHT; y += 2) {
        for (let x = 0; x < GRID_WIDTH; x += 3) {
          const current = currents[y][x];
          const px = x * cellWidth + cellWidth / 2;
          const py = y * cellHeight + cellHeight / 2;

          const arrowLength = 8 + current.speed * current.strength * 15;
          const endX = px + Math.cos(current.angle) * arrowLength;
          const endY = py + Math.sin(current.angle) * arrowLength;

          ctx.globalAlpha = 0.3 + current.strength * 0.5;
          ctx.lineWidth = 1 + current.strength * 2;

          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(endX, endY);
          ctx.stroke();

          const arrowHeadLength = 4 + current.strength * 4;
          const arrowAngle = Math.PI / 6;
          ctx.beginPath();
          ctx.moveTo(endX, endY);
          ctx.lineTo(
            endX - arrowHeadLength * Math.cos(current.angle - arrowAngle),
            endY - arrowHeadLength * Math.sin(current.angle - arrowAngle),
          );
          ctx.lineTo(
            endX - arrowHeadLength * Math.cos(current.angle + arrowAngle),
            endY - arrowHeadLength * Math.sin(current.angle + arrowAngle),
          );
          ctx.closePath();
          ctx.fill();

          ctx.globalAlpha = 1;
        }
      }
    },
    [width, height, showCurrents, GRID_WIDTH, GRID_HEIGHT],
  );

  const drawParticles = useCallback(
    (ctx: CanvasRenderingContext2D, particles: Particle[]) => {
      if (!showParticles) return;

      for (const particle of particles) {
        const alpha = 1 - particle.age / particle.maxAge;
        const size = particle.size * (0.5 + 0.5 * alpha);

        ctx.globalAlpha = alpha * 0.8;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha * 0.3;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, size * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    [showParticles],
  );

  const drawOverlay = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 5]);
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText('赤道', 10, height / 2 - 8);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '11px Arial';
      ctx.textAlign = 'left';
      ctx.fillText('西太平洋', 15, 20);
      ctx.textAlign = 'right';
      ctx.fillText('东太平洋', width - 15, 20);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('亚洲', width * 0.08, height * 0.15);
      ctx.fillText('澳大利亚', width * 0.15, height * 0.85);
      ctx.fillText('南美洲', width * 0.88, height * 0.85);
      ctx.fillText('北美洲', width * 0.82, height * 0.15);
    },
    [width, height],
  );

  const drawColorBar = useCallback(
    (ctx: CanvasRenderingContext2D, mode: SimulationMode) => {
      const barWidth = 300;
      const barHeight = 15;
      const barX = width / 2 - barWidth / 2;
      const barY = height - 45;

      const gradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
      gradient.addColorStop(0, 'rgb(0, 100, 255)');
      gradient.addColorStop(0.25, 'rgb(100, 180, 255)');
      gradient.addColorStop(0.5, 'rgb(180, 220, 200)');
      gradient.addColorStop(0.75, 'rgb(255, 180, 100)');
      gradient.addColorStop(1, 'rgb(255, 80, 0)');

      ctx.fillStyle = gradient;
      ctx.fillRect(barX, barY, barWidth, barHeight);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barWidth, barHeight);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = '11px Arial';
      ctx.textAlign = 'center';

      const labels = ['-5°C', '-2.5°C', '0°C', '+2.5°C', '+5°C'];
      for (let i = 0; i < labels.length; i++) {
        const x = barX + (barWidth * i) / 4;
        ctx.fillText(labels[i], x, barY + barHeight + 14);
      }

      ctx.font = 'bold 12px Arial';
      const modeText = mode === 'elnino' ? '厄尔尼诺' : mode === 'lanina' ? '拉尼娜' : '正常';
      ctx.fillText(`海温异常 - ${modeText}`, width / 2, barY - 8);
    },
    [width, height],
  );

  const wasPlayingRef = useRef(isPlaying);

  const animate = useCallback(
    (timestamp: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (lastTimeRef.current === 0) {
        lastTimeRef.current = timestamp;
      }

      if (wasPlayingRef.current !== isPlaying) {
        lastTimeRef.current = timestamp;
        wasPlayingRef.current = isPlaying;
      }

      const deltaTime = Math.min((timestamp - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = timestamp;

      if (isPlaying) {
        internalTimeRef.current += deltaTime * speed;
        setTime(internalTimeRef.current);
      } else {
        internalTimeRef.current = externalTime;
      }

      const currentTime = internalTimeRef.current;

      const cells = generateTemperatureData(mode, currentTime);
      const currents = generateOceanCurrents(mode, currentTime);

      ctx.clearRect(0, 0, width, height);

      const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
      bgGradient.addColorStop(0, '#0a1628');
      bgGradient.addColorStop(0.5, '#0c2540');
      bgGradient.addColorStop(1, '#0a1628');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, width, height);

      drawHeatmap(ctx, cells);
      drawOverlay(ctx);
      drawCurrents(ctx, currents);

      if (showParticles) {
        if (particlesRef.current.length === 0) {
          for (let i = 0; i < PARTICLE_COUNT; i++) {
            particlesRef.current.push(createParticle(width, height, mode));
          }
        }

        if (isPlaying) {
          particlesRef.current = particlesRef.current
            .map((p) => updateParticle(p, width, height, currents, mode, deltaTime * 60))
            .filter((p) => p.age < p.maxAge);

          while (particlesRef.current.length < PARTICLE_COUNT) {
            particlesRef.current.push(createParticle(width, height, mode));
          }
        }

        drawParticles(ctx, particlesRef.current);
      } else {
        particlesRef.current = [];
      }

      drawColorBar(ctx, mode);

      animationRef.current = requestAnimationFrame(animate);
    },
    [
      mode,
      externalTime,
      isPlaying,
      speed,
      width,
      height,
      showCurrents,
      showParticles,
      showTemperatureLabels,
      setTime,
      drawHeatmap,
      drawCurrents,
      drawParticles,
      drawOverlay,
      drawColorBar,
      PARTICLE_COUNT,
    ],
  );

  useEffect(() => {
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animate]);

  useEffect(() => {
    particlesRef.current = [];
    internalTimeRef.current = externalTime;
  }, [mode, externalTime]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="rounded-xl shadow-2xl"
      style={{ maxWidth: '100%', height: 'auto' }}
    />
  );
}
