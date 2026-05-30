import { useEffect, useRef, useCallback } from 'react';
import { JuliaRenderer, RenderParams } from '@/utils/JuliaRenderer';
import { useJuliaStore } from '@/store/useJuliaStore';

interface JuliaCanvasProps {
  onFpsUpdate?: (fps: number) => void;
}

export function JuliaCanvas({ onFpsUpdate }: JuliaCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<JuliaRenderer | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    cRe,
    cIm,
    maxIterations,
    centerX,
    centerY,
    zoom,
    colorMap,
    isAnimating,
  } = useJuliaStore();

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;

    const renderer = new JuliaRenderer(canvas);
    rendererRef.current = renderer;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      renderer.resize(rect.width, rect.height);
    };

    resize();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      renderer.destroy();
    };
  }, []);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;

    const params: RenderParams = {
      cRe,
      cIm,
      maxIterations,
      centerX,
      centerY,
      zoom,
      colorMap,
      colorOffset: 0,
    };

    renderer.updateParams(params);
  }, [cRe, cIm, maxIterations, centerX, centerY, zoom, colorMap]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;

    if (isAnimating) {
      renderer.startLoop(() => {
        onFpsUpdate?.(renderer.getFps());
      });
    } else {
      renderer.stopLoop();
      const params = renderer.getParams();
      if (params) {
        renderer.renderStatic(params);
      }
    }

    return () => {
      renderer.stopLoop();
    };
  }, [isAnimating, onFpsUpdate]);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ display: 'block' }}
      />
    </div>
  );
}
