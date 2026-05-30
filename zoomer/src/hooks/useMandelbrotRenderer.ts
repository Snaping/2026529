import { useRef, useCallback, useEffect, useState } from "react";
import { Viewport, getViewBounds } from "@/utils/mandelbrot";
import { ColorScheme, interpolateColor } from "@/utils/colorSchemes";

export function useMandelbrotRenderer(
  canvasRef: React.RefObject<HTMLCanvasElement>,
  viewport: Viewport,
  colorScheme: ColorScheme,
  renderQuality: number = 1
) {
  const imageDataRef = useRef<ImageData | null>(null);
  const renderTimeRef = useRef<number>(0);
  const colorOffsetRef = useRef<number>(0);
  const isRenderingRef = useRef<boolean>(false);
  const pendingRenderRef = useRef<number | null>(null);
  const [isRendering, setIsRendering] = useState(false);

  const renderSync = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return false;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return false;

    const startTime = performance.now();

    const width = canvas.width;
    const height = canvas.height;
    const step = Math.max(1, Math.round(1 / renderQuality));

    if (!imageDataRef.current ||
        imageDataRef.current.width !== width ||
        imageDataRef.current.height !== height) {
      imageDataRef.current = ctx.createImageData(width, height);
    }

    const imageData = imageDataRef.current;
    const data = imageData.data;
    const bounds = getViewBounds(width, height, viewport);
    const dx = (bounds.maxX - bounds.minX) / width;
    const dy = (bounds.maxY - bounds.minY) / height;

    const maxIter = viewport.iterationCount;
    const colors = colorScheme.colors;
    const speed = colorScheme.speed;
    const colorOffset = colorOffsetRef.current;

    for (let py = 0; py < height; py += step) {
      const cy = bounds.minY + py * dy;
      for (let px = 0; px < width; px += step) {
        const cx = bounds.minX + px * dx;

        let zx = 0, zy = 0, iter = 0;
        let zx2 = 0, zy2 = 0;

        while (zx2 + zy2 <= 4 && iter < maxIter) {
          zy = 2 * zx * zy + cy;
          zx = zx2 - zy2 + cx;
          zx2 = zx * zx;
          zy2 = zy * zy;
          iter++;
        }

        let smooth: number;
        if (iter === maxIter) {
          smooth = maxIter;
        } else {
          const logZn = Math.log(zx2 + zy2) / 2;
          const nu = Math.log(logZn / Math.log(2)) / Math.log(2);
          smooth = iter + 1 - nu;
        }

        const t = smooth / maxIter;
        const [r, g, b] = interpolateColor(colors, t, speed, colorOffset);

        for (let dy2 = 0; dy2 < step && py + dy2 < height; dy2++) {
          for (let dx2 = 0; dx2 < step && px + dx2 < width; dx2++) {
            const idx = ((py + dy2) * width + (px + dx2)) * 4;
            data[idx] = r;
            data[idx + 1] = g;
            data[idx + 2] = b;
            data[idx + 3] = 255;
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    renderTimeRef.current = performance.now() - startTime;
    return true;
  }, [canvasRef, viewport, colorScheme, renderQuality]);

  const scheduleRender = useCallback((delay: number = 0) => {
    if (pendingRenderRef.current !== null) {
      cancelAnimationFrame(pendingRenderRef.current);
    }

    if (delay <= 0) {
      pendingRenderRef.current = requestAnimationFrame(() => {
        if (isRenderingRef.current) return;
        isRenderingRef.current = true;
        setIsRendering(true);
        renderSync();
        isRenderingRef.current = false;
        setIsRendering(false);
        pendingRenderRef.current = null;
      });
    } else {
      const timerId = window.setTimeout(() => {
        pendingRenderRef.current = requestAnimationFrame(() => {
          if (isRenderingRef.current) return;
          isRenderingRef.current = true;
          setIsRendering(true);
          renderSync();
          isRenderingRef.current = false;
          setIsRendering(false);
          pendingRenderRef.current = null;
        });
      }, delay);
      pendingRenderRef.current = timerId as unknown as number;
    }
  }, [renderSync]);

  const renderImmediate = useCallback(() => {
    if (isRenderingRef.current) return false;
    isRenderingRef.current = true;
    setIsRendering(true);
    const result = renderSync();
    isRenderingRef.current = false;
    setIsRendering(false);
    return result;
  }, [renderSync]);

  const getRenderTime = useCallback(() => renderTimeRef.current, []);

  const resize = useCallback((width: number, height: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    imageDataRef.current = null;
  }, [canvasRef]);

  useEffect(() => {
    return () => {
      if (pendingRenderRef.current !== null) {
        cancelAnimationFrame(pendingRenderRef.current);
      }
    };
  }, []);

  return { renderImmediate, scheduleRender, resize, getRenderTime, isRendering };
}
