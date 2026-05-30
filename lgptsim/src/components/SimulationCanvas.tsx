import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { useSimulation } from '../hooks/useSimulation';
import {
  RenderContext,
  drawBackground,
  drawStars,
  drawGrid,
  drawMoonOrbit,
  drawCelestialBody,
  drawLagrangePoint,
  drawParticleTrail,
  drawParticle,
  drawInfoText,
  worldToScreen,
} from '../utils/rendering';
import { LagrangeLabel } from '../types/simulation';

export const SimulationCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const renderTimeRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  const {
    particles,
    lagrangePoints,
    celestialBodies,
    stars,
    startAnimation,
  } = useSimulation();

  const {
    isPlaying,
    speed,
    showTrails,
    showLabels,
    showOrbits,
    zoom,
    centerX,
    centerY,
    selectedPoint,
    setZoom,
    setCenter,
    setSelectedPoint,
    setTime,
  } = useSimulationStore();

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    startAnimation(isPlaying, speed, (delta) => {
      setTime(delta);
    });
  }, [isPlaying, speed, startAnimation, setTime]);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const ctx: RenderContext = {
        ctx: {} as CanvasRenderingContext2D,
        width: dimensions.width,
        height: dimensions.height,
        scale: Math.min(dimensions.width, dimensions.height) * 0.35,
        offsetX: centerX,
        offsetY: centerY,
        zoom,
        time: renderTimeRef.current,
      };

      let clickedPoint: LagrangeLabel | null = null;

      for (const point of lagrangePoints) {
        const screenPos = worldToScreen(point.position, ctx);
        const dist = Math.sqrt(
          Math.pow(mouseX - screenPos.x, 2) + Math.pow(mouseY - screenPos.y, 2)
        );
        if (dist < 20) {
          clickedPoint = point.label;
          break;
        }
      }

      setSelectedPoint(clickedPoint === selectedPoint ? null : clickedPoint);
    },
    [dimensions, zoom, centerX, centerY, lagrangePoints, selectedPoint, setSelectedPoint]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      setZoom(zoom * delta);
    },
    [zoom, setZoom]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      isDraggingRef.current = true;
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    },
    []
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (!isDraggingRef.current) return;

      const dx = e.clientX - lastMousePosRef.current.x;
      const dy = e.clientY - lastMousePosRef.current.y;
      const scale = Math.min(dimensions.width, dimensions.height) * 0.35 * zoom;

      setCenter(centerX + dx / scale, centerY - dy / scale);
      lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    },
    [dimensions, zoom, centerX, centerY, setCenter]
  );

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderCtx: RenderContext = {
      ctx,
      width: dimensions.width,
      height: dimensions.height,
      scale: Math.min(dimensions.width, dimensions.height) * 0.35,
      offsetX: centerX,
      offsetY: centerY,
      zoom,
      time: renderTimeRef.current,
    };

    renderTimeRef.current += 16;

    drawBackground(renderCtx);
    drawStars(renderCtx, stars);
    drawGrid(renderCtx);

    if (showOrbits) {
      drawMoonOrbit(renderCtx);
    }

    if (showTrails) {
      particles.forEach((particle) => {
        if (!selectedPoint || particle.associatedPoint === selectedPoint) {
          drawParticleTrail(renderCtx, particle);
        }
      });
    }

    celestialBodies.forEach((body) => {
      drawCelestialBody(renderCtx, body);
    });

    lagrangePoints.forEach((point) => {
      drawLagrangePoint(renderCtx, point, point.label === selectedPoint, showLabels);
    });

    particles.forEach((particle) => {
      if (!selectedPoint || particle.associatedPoint === selectedPoint) {
        drawParticle(renderCtx, particle);
      }
    });

    drawInfoText(renderCtx, `缩放: ${(zoom * 100).toFixed(0)}%`, 15, 25);
    drawInfoText(
      renderCtx,
      `状态: ${isPlaying ? '▶ 运行中' : '⏸ 已暂停'}`,
      15,
      50
    );
    drawInfoText(renderCtx, `速度: ${speed.toFixed(1)}x`, 15, 75);
  }, [
    dimensions,
    zoom,
    centerX,
    centerY,
    particles,
    lagrangePoints,
    celestialBodies,
    stars,
    showTrails,
    showLabels,
    showOrbits,
    selectedPoint,
    isPlaying,
    speed,
  ]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden cursor-grab active:cursor-grabbing"
    >
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        onClick={handleCanvasClick}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="block"
      />
      <div className="absolute bottom-4 left-4 text-xs text-white/60 space-y-1">
        <p>🖱️ 滚轮缩放 | 拖拽平移 | 点击拉格朗日点查看详情</p>
      </div>
    </div>
  );
};
