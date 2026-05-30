import { useRef, useState, useEffect, useCallback } from "react";
import { useFractalStore } from "@/store/useFractalStore";
import { useMandelbrotRenderer } from "@/hooks/useMandelbrotRenderer";
import { Viewport, screenToComplex, generateRandomTarget, calculateAdaptiveIterations } from "@/utils/mandelbrot";
import { easeInOutCubic } from "@/utils/easing";

export default function MandelbrotCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const viewport = useFractalStore((state) => state.viewport);
  const colorScheme = useFractalStore((state) => state.colorScheme);
  const animation = useFractalStore((state) => state.animation);
  const isAutoRoaming = useFractalStore((state) => state.isAutoRoaming);
  const autoRoamSpeed = useFractalStore((state) => state.autoRoamSpeed);
  const isPaused = useFractalStore((state) => state.isPaused);
  const showCrosshair = useFractalStore((state) => state.showCrosshair);
  const renderQuality = useFractalStore((state) => state.renderQuality);

  const setFPS = useFractalStore((state) => state.setFPS);
  const startAnimation = useFractalStore((state) => state.startAnimation);
  const updateAnimation = useFractalStore((state) => state.updateAnimation);
  const stopAnimation = useFractalStore((state) => state.stopAnimation);
  const setViewport = useFractalStore((state) => state.setViewport);

  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });
  const [showHover, setShowHover] = useState(false);
  const [cssTransform, setCssTransform] = useState({ scale: 1, tx: 0, ty: 0 });

  const lastRenderedViewportRef = useRef<Viewport | null>(null);
  const interactTimerRef = useRef<number | null>(null);
  const autoRoamTimerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const frameCountRef = useRef(0);
  const lastFPSUpdateRef = useRef(0);
  const animBaseViewportRef = useRef<Viewport | null>(null);
  const animCssScaleRef = useRef(1);

  const { renderImmediate, scheduleRender, resize } = useMandelbrotRenderer(
    canvasRef,
    viewport,
    colorScheme,
    renderQuality
  );

  useEffect(() => {
    if (containerRef.current) {
      const { clientWidth, clientHeight } = containerRef.current;
      resize(clientWidth, clientHeight);
    }
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        resize(clientWidth, clientHeight);
        scheduleRender(0);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [resize, scheduleRender]);

  useEffect(() => {
    renderImmediate();
    lastRenderedViewportRef.current = { ...viewport };
  }, []);

  const computeViewportFromTransform = useCallback((
    baseViewport: Viewport,
    cssScale: number,
    cssTx: number,
    cssTy: number,
    canvasWidth: number,
    canvasHeight: number
  ): Viewport => {
    const aspectRatio = canvasWidth / canvasHeight;
    const baseScale = 3 / (baseViewport.zoom * Math.min(aspectRatio, 1));
    const viewWidth = baseScale * aspectRatio;
    const viewHeight = baseScale;

    const newZoom = baseViewport.zoom * cssScale;
    const offsetX = -cssTx / (canvasWidth * cssScale) * viewWidth;
    const offsetY = -cssTy / (canvasHeight * cssScale) * viewHeight;

    return {
      centerX: baseViewport.centerX + offsetX,
      centerY: baseViewport.centerY + offsetY,
      zoom: newZoom,
      iterationCount: calculateAdaptiveIterations(newZoom, 100),
    };
  }, []);

  const flushCssTransform = useCallback(() => {
    if (!lastRenderedViewportRef.current || !canvasRef.current) return;

    const newViewport = computeViewportFromTransform(
      lastRenderedViewportRef.current,
      cssTransform.scale,
      cssTransform.tx,
      cssTransform.ty,
      canvasRef.current.width,
      canvasRef.current.height
    );

    setViewport(newViewport);
    setCssTransform({ scale: 1, tx: 0, ty: 0 });
    scheduleRender(16);
  }, [cssTransform, computeViewportFromTransform, setViewport, scheduleRender]);

  useEffect(() => {
    if (cssTransform.scale !== 1 || cssTransform.tx !== 0 || cssTransform.ty !== 0) {
      if (interactTimerRef.current !== null) {
        clearTimeout(interactTimerRef.current);
      }
      interactTimerRef.current = window.setTimeout(() => {
        flushCssTransform();
        interactTimerRef.current = null;
      }, 150);
    }
    return () => {
      if (interactTimerRef.current !== null) {
        clearTimeout(interactTimerRef.current);
      }
    };
  }, [cssTransform, flushCssTransform]);

  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const hasDraggedRef = useRef(false);

  const applyZoomViaCss = useCallback((
    factor: number,
    mouseX: number,
    mouseY: number,
    containerWidth: number,
    containerHeight: number
  ) => {
    setCssTransform(prev => {
      const newScale = prev.scale * factor;
      const cx = mouseX - containerWidth / 2;
      const cy = mouseY - containerHeight / 2;
      const newTx = cx - (cx - prev.tx) * factor;
      const newTy = cy - (cy - prev.ty) * factor;
      return { scale: newScale, tx: newTx, ty: newTy };
    });
  }, []);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (animation.isAnimating) return;

    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const factor = e.deltaY > 0 ? 0.92 : 1.08;
    applyZoomViaCss(factor, mouseX, mouseY, rect.width, rect.height);
  }, [animation.isAnimating, applyZoomViaCss]);

  const handleMouseDown = useCallback((e: MouseEvent) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      lastMouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    if (animation.isAnimating) {
      stopAnimation();
    }
  }, [animation.isAnimating, stopAnimation]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setHoverPos({ x, y });
    setShowHover(true);

    if (!isDraggingRef.current) return;

    const dx = x - lastMouseRef.current.x;
    const dy = y - lastMouseRef.current.y;

    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
      hasDraggedRef.current = true;
    }

    if (hasDraggedRef.current) {
      setCssTransform(prev => ({
        ...prev,
        tx: prev.tx + dx,
        ty: prev.ty + dy,
      }));
    }

    lastMouseRef.current = { x, y };
  }, []);

  const handleMouseUp = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;

    if (!hasDraggedRef.current) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const complex = screenToComplex(x, y, canvas.width, canvas.height, viewport);
      const targetZoom = viewport.zoom * 50;
      startAnimation(
        { centerX: complex.x, centerY: complex.y, zoom: targetZoom },
        4000,
        easeInOutCubic
      );
    }

    hasDraggedRef.current = false;
  }, [viewport, startAnimation]);

  const handleMouseLeave = useCallback(() => {
    isDraggingRef.current = false;
    hasDraggedRef.current = false;
    setShowHover(false);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("mousedown", handleMouseDown);
    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseup", handleMouseUp);
    container.addEventListener("mouseleave", handleMouseLeave);
    container.addEventListener("contextmenu", (e) => e.preventDefault());

    return () => {
      container.removeEventListener("wheel", handleWheel);
      container.removeEventListener("mousedown", handleMouseDown);
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseup", handleMouseUp);
      container.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [handleWheel, handleMouseDown, handleMouseMove, handleMouseUp, handleMouseLeave]);

  useEffect(() => {
    if (!isAutoRoaming || isPaused) {
      if (autoRoamTimerRef.current) {
        clearTimeout(autoRoamTimerRef.current);
        autoRoamTimerRef.current = null;
      }
      return;
    }

    const startNextRoam = () => {
      if (animation.isAnimating) return;

      const target = generateRandomTarget();
      const currentZoom = viewport.zoom;
      const targetZoom = currentZoom > 1000 ? 1 : currentZoom * 100;
      const duration = 5000 / autoRoamSpeed;

      startAnimation(
        { centerX: target.x, centerY: target.y, zoom: targetZoom },
        duration,
        easeInOutCubic
      );

      autoRoamTimerRef.current = window.setTimeout(startNextRoam, duration + 1500);
    };

    startNextRoam();
    return () => {
      if (autoRoamTimerRef.current) {
        clearTimeout(autoRoamTimerRef.current);
      }
    };
  }, [isAutoRoaming, isPaused, autoRoamSpeed, animation.isAnimating, viewport.zoom, startAnimation]);

  useEffect(() => {
    if (!animation.isAnimating) return;

    animBaseViewportRef.current = lastRenderedViewportRef.current
      ? { ...lastRenderedViewportRef.current }
      : { ...viewport };
    animCssScaleRef.current = 1;

    const animate = (time: number) => {
      frameCountRef.current++;
      if (time - lastFPSUpdateRef.current >= 1000) {
        setFPS(Math.round((frameCountRef.current * 1000) / (time - lastFPSUpdateRef.current)));
        frameCountRef.current = 0;
        lastFPSUpdateRef.current = time;
      }

      const stillAnimating = updateAnimation(time);

      if (animBaseViewportRef.current && canvasRef.current) {
        const baseZoom = animBaseViewportRef.current.zoom;
        const currentZoom = viewport.zoom;
        const scaleRatio = currentZoom / baseZoom;

        const baseCx = animBaseViewportRef.current.centerX;
        const baseCy = animBaseViewportRef.current.centerY;
        const newCx = viewport.centerX;
        const newCy = viewport.centerY;

        const aspectRatio = canvasRef.current.width / canvasRef.current.height;
        const baseViewScale = 3 / (baseZoom * Math.min(aspectRatio, 1));
        const viewWidth = baseViewScale * aspectRatio;
        const viewHeight = baseViewScale;

        const panOffsetX = -(newCx - baseCx) / viewWidth * canvasRef.current.width;
        const panOffsetY = -(newCy - baseCy) / viewHeight * canvasRef.current.height;

        setCssTransform({
          scale: scaleRatio,
          tx: panOffsetX,
          ty: panOffsetY,
        });
      }

      if (stillAnimating) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        stopAnimation();
        setCssTransform({ scale: 1, tx: 0, ty: 0 });
        scheduleRender(0);
        lastRenderedViewportRef.current = null;
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [animation.isAnimating, updateAnimation, stopAnimation, scheduleRender, setFPS, viewport]);

  useEffect(() => {
    if (animation.isAnimating) return;

    if (!lastRenderedViewportRef.current ||
        lastRenderedViewportRef.current.centerX !== viewport.centerX ||
        lastRenderedViewportRef.current.centerY !== viewport.centerY ||
        lastRenderedViewportRef.current.zoom !== viewport.zoom) {
      const timer = setTimeout(() => {
        renderImmediate();
        lastRenderedViewportRef.current = { ...viewport };
      }, 16);
      return () => clearTimeout(timer);
    }
  }, [viewport, colorScheme, renderQuality, animation.isAnimating, renderImmediate]);

  const canvas = canvasRef.current;
  const hasTransform = cssTransform.scale !== 1 || cssTransform.tx !== 0 || cssTransform.ty !== 0;
  const displayViewport = hasTransform && lastRenderedViewportRef.current && canvas
    ? computeViewportFromTransform(lastRenderedViewportRef.current, cssTransform.scale, cssTransform.tx, cssTransform.ty, canvas.width, canvas.height)
    : viewport;

  const hoverComplex = canvas
    ? screenToComplex(hoverPos.x, hoverPos.y, canvas.width, canvas.height, displayViewport)
    : { x: 0, y: 0 };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden cursor-crosshair"
      onMouseEnter={() => setShowHover(true)}
    >
      <div
        style={{
          transform: `translate(${cssTransform.tx}px, ${cssTransform.ty}px) scale(${cssTransform.scale})`,
          transformOrigin: "center center",
          willChange: hasTransform ? "transform" : "auto",
          width: "100%",
          height: "100%",
        }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0"
          style={{
            background: "#0a0a0f",
            imageRendering: cssTransform.scale > 1.5 ? "auto" : "pixelated",
          }}
        />
      </div>

      {showCrosshair && showHover && (
        <>
          <div
            className="absolute pointer-events-none border border-white/30"
            style={{ left: 0, top: hoverPos.y - 0.5, width: "100%", height: 1 }}
          />
          <div
            className="absolute pointer-events-none border border-white/30"
            style={{ left: hoverPos.x - 0.5, top: 0, width: 1, height: "100%" }}
          />
          <div
            className="absolute pointer-events-none bg-black/60 text-white/80 text-xs font-mono px-2 py-1 rounded"
            style={{ left: hoverPos.x + 12, top: hoverPos.y + 12 }}
          >
            <div>X: {hoverComplex.x.toExponential(6)}</div>
            <div>Y: {hoverComplex.y.toExponential(6)}</div>
          </div>
        </>
      )}

      {animation.isAnimating && (
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute inset-0"
            style={{
              background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.15) 100%)",
            }}
          />
        </div>
      )}
    </div>
  );
}
