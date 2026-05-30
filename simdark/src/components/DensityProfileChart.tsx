import { useRef, useEffect } from 'react';
import { useSimulationStore } from '../store/simulationStore';
import { computeRadialDensityProfile } from '../utils/physics';
import { renderDensityProfile } from '../utils/renderer';
import { X } from 'lucide-react';

export default function DensityProfileChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { showDensityProfile, toggleDensityProfile, particles, statistics, params, showTheoryPanel } = useSimulationStore();

  useEffect(() => {
    if (!showDensityProfile) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 240;
    const height = 170;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (particles.length === 0) return;

    const profile = computeRadialDensityProfile(
      particles,
      statistics.centerOfMassX || 0,
      statistics.centerOfMassY || 0,
      25,
      params.initialRadius * 1.5
    );

    renderDensityProfile(ctx, profile, 0, 0, width, height);
  }, [showDensityProfile, particles, statistics, params.initialRadius]);

  if (!showDensityProfile) return null;

  const rightOffset = showTheoryPanel ? 436 : 16;

  return (
    <div
      className="fixed rounded-lg overflow-hidden"
      style={{
        bottom: 64,
        right: rightOffset,
        transition: 'right 0.3s ease',
        zIndex: 25,
      }}
    >
      <div className="relative">
        <canvas ref={canvasRef} className="block" />
        <button
          onClick={toggleDensityProfile}
          className="absolute top-1.5 right-1.5 p-0.5 rounded transition-colors hover:bg-white/10"
          style={{ color: 'var(--color-text-dim)' }}
        >
          <X size={12} />
        </button>
      </div>
    </div>
  );
}
