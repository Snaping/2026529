import { useEffect, useRef, useState } from "react";
import { getRenderer } from "@/illusions";
import { cn } from "@/lib/utils";

interface IllusionCanvasProps {
  illusionId: string;
  params: Record<string, number>;
  isRevealed: boolean;
  className?: string;
}

export default function IllusionCanvas({ illusionId, params, isRevealed, className }: IllusionCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<() => void>();
  const [dimensions, setDimensions] = useState({ width: 600, height: 480 });

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const w = Math.max(300, Math.min(rect.width, 800));
        const h = Math.max(240, Math.min(rect.height, 640));
        setDimensions({ width: w, height: h });
      }
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = getRenderer(illusionId);
    if (!renderer) return;

    canvas.width = dimensions.width * window.devicePixelRatio;
    canvas.height = dimensions.height * window.devicePixelRatio;
    canvas.style.width = `${dimensions.width}px`;
    canvas.style.height = `${dimensions.height}px`;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }

    if (cancelRef.current) {
      cancelRef.current();
    }
    cancelRef.current = undefined;

    if (renderer.animate) {
      cancelRef.current = renderer.animate(canvas, params);
    } else {
      renderer.render(canvas, params);
    }

    if (isRevealed && renderer.reveal) {
      renderer.reveal(canvas);
    }

    return () => {
      if (cancelRef.current) {
        cancelRef.current();
        cancelRef.current = undefined;
      }
    };
  }, [illusionId, params, isRevealed, dimensions]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex items-center justify-center rounded-xl overflow-hidden",
        "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900",
        "border border-white/10 shadow-2xl",
        className
      )}
      style={{ minHeight: "480px" }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.05)_0%,transparent_60%)]" />
      <canvas
        ref={canvasRef}
        className="relative z-10 max-w-full"
        style={{ maxHeight: "640px" }}
      />
      {isRevealed && (
        <div className="absolute top-4 left-4 z-20 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-medium">
          真相模式
        </div>
      )}
    </div>
  );
}
