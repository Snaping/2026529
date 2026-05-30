import { useEffect, useRef, useCallback } from 'react';
import { useCanvas } from '@/hooks/useCanvas';
import { useAnimationLoop } from '@/hooks/useAnimationLoop';
import { useSimulationStore } from '@/store/useSimulationStore';
import { drawMagnet } from './MagnetRenderer';
import { FieldLineRenderer } from './FieldLineRenderer';
import { ParticleRenderer } from './ParticleRenderer';
import { HeatmapRenderer } from './HeatmapRenderer';
import { BackgroundRenderer } from './BackgroundRenderer';
import { drawCompass, drawFieldVector } from './CompassRenderer';
import { COLORS } from '@/utils/colors';
import { getFieldAtPoint } from '@/physics/MagneticField';

const fieldLineRenderer = new FieldLineRenderer();
const particleRenderer = new ParticleRenderer();
const heatmapRenderer = new HeatmapRenderer();
const backgroundRenderer = new BackgroundRenderer();

interface FieldInfo {
  magnitude: number;
  angle: number;
}

export default function MagneticCanvas() {
  const fieldInfoRef = useRef<FieldInfo>({ magnitude: 0, angle: 0 });
  const initializedRef = useRef(false);

  const {
    magnet,
    params,
    compassPosition,
    isPlaying,
    animationProgress,
    setAnimationProgress,
    setCompassPosition
  } = useSimulationStore();

  const handleResize = useCallback((size: { width: number; height: number }) => {
    backgroundRenderer.init(size.width, size.height);
    initializedRef.current = false;
  }, []);

  const { canvasRef, getContext, getSize } = useCanvas({
    onResize: handleResize,
    autoResize: true
  });

  const isDraggingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getCanvasCoords = (e: MouseEvent | TouchEvent) => {
      const rect = canvas.getBoundingClientRect();
      let clientX: number, clientY: number;
      
      if ('touches' in e) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }
      
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (!params.showCompass) return;
      const pos = getCanvasCoords(e);
      const size = getSize();
      const centerX = size.width / 2;
      const centerY = size.height / 2;
      const dx = pos.x - compassPosition.x;
      const dy = pos.y - compassPosition.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 40) {
        isDraggingRef.current = true;
        e.preventDefault();
      }
      
      void centerX;
      void centerY;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const pos = getCanvasCoords(e);
      const size = getSize();
      const centerX = size.width / 2;
      const centerY = size.height / 2;
      
      const positionedMagnet = {
        ...magnet,
        position: { x: centerX, y: centerY }
      };
      
      const field = getFieldAtPoint(pos.x, pos.y, positionedMagnet);
      fieldInfoRef.current = {
        magnitude: field.magnitude * 1e12,
        angle: field.angle
      };
      
      if (isDraggingRef.current && params.showCompass) {
        setCompassPosition(pos);
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (!params.showCompass) return;
      const pos = getCanvasCoords(e);
      const dx = pos.x - compassPosition.x;
      const dy = pos.y - compassPosition.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 50) {
        isDraggingRef.current = true;
        e.preventDefault();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isDraggingRef.current && params.showCompass) {
        const pos = getCanvasCoords(e);
        setCompassPosition(pos);
        e.preventDefault();
      }
    };

    const handleTouchEnd = () => {
      isDraggingRef.current = false;
    };

    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseleave', handleMouseUp);
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd);

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mouseleave', handleMouseUp);
      canvas.removeEventListener('touchstart', handleTouchStart);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('touchend', handleTouchEnd);
    };
  }, [compassPosition, params.showCompass, magnet, setCompassPosition, getSize]);

  const render = useCallback((dt: number, elapsed: number) => {
    const ctx = getContext();
    const size = getSize();
    
    if (!ctx || size.width === 0 || size.height === 0) return;

    const { width, height } = size;
    const centerX = width / 2;
    const centerY = height / 2;

    if (!initializedRef.current) {
      backgroundRenderer.init(width, height);
      particleRenderer.init(params.particleCount, width, height, magnet);
      initializedRef.current = true;
    }

    const drawMagnetAt = {
      ...magnet,
      position: { x: centerX, y: centerY }
    };

    backgroundRenderer.update(width, height, dt);
    backgroundRenderer.draw(ctx, elapsed);

    if (params.showHeatmap) {
      heatmapRenderer.update(magnet, width, height);
      heatmapRenderer.draw(ctx, params.heatmapOpacity, width, height);
    }

    if (params.showFieldLines) {
      fieldLineRenderer.update(magnet, width, height, params.fieldLineDensity);
      fieldLineRenderer.draw(ctx, animationProgress, params.lineOpacity, elapsed);
    }

    if (params.showParticles) {
      if (isPlaying) {
        particleRenderer.update(
          magnet,
          width,
          height,
          params.animationSpeed,
          dt * 60
        );
      }
      particleRenderer.adjustCount(params.particleCount, width, height, magnet);
      particleRenderer.draw(ctx, params.particleOpacity, elapsed);
    }

    drawMagnet(ctx, drawMagnetAt, elapsed);

    if (params.showCompass) {
      const compassResult = drawCompass(
        ctx,
        compassPosition,
        magnet,
        width,
        height,
        elapsed
      );
      fieldInfoRef.current = compassResult;
      
      drawFieldVector(
        ctx,
        { x: compassPosition.x, y: compassPosition.y + 60 },
        compassResult.angle,
        compassResult.magnitude,
        40
      );

      ctx.save();
      ctx.fillStyle = COLORS.glass;
      ctx.strokeStyle = COLORS.glassBorder;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(compassPosition.x - 60, compassPosition.y - 75, 120, 30, 8);
      ctx.fill();
      ctx.stroke();
      
      ctx.fillStyle = COLORS.text;
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `场强: ${compassResult.magnitude.toFixed(2)} μT`,
        compassPosition.x,
        compassPosition.y - 56
      );
      ctx.restore();
    }

    if (params.showHeatmap) {
      heatmapRenderer.drawColorBar(ctx, width - 40, height - 180, 12, 120);
    }

    backgroundRenderer.drawVignette(ctx);
  }, [getContext, getSize, magnet, params, compassPosition, animationProgress, isPlaying]);

  useAnimationLoop({
    onFrame: (dt, elapsed) => {
      if (isPlaying && animationProgress < 1) {
        const newProgress = Math.min(1, animationProgress + dt * 0.3 * params.animationSpeed);
        setAnimationProgress(newProgress);
      }
      render(dt, elapsed);
    },
    enabled: true
  });

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        style={{ touchAction: 'none' }}
      />
      
      {!params.showCompass && (
        <div className="absolute bottom-4 right-4 bg-slate-900/70 backdrop-blur-sm rounded-lg px-3 py-2 text-xs text-slate-300 border border-slate-700/50">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>场强: {fieldInfoRef.current.magnitude.toFixed(2)} μT</span>
          </div>
          <div className="text-slate-500 mt-1">
            角度: {((fieldInfoRef.current.angle * 180 / Math.PI) % 360).toFixed(1)}°
          </div>
        </div>
      )}
    </div>
  );
}
