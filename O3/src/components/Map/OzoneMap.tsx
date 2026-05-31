import { useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OzoneGridCell, THRESHOLD_DU, COLOR_SCALE } from '@/types/ozone';
import { getConcentrationColor, getConcentrationOpacity } from '@/utils/dataGenerator';
import { useAppStore } from '@/store/appStore';

interface OzoneMapProps {
  width?: number;
  height?: number;
}

export default function OzoneMap({ width = 500, height = 500 }: OzoneMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const currentData = useAppStore(state => state.getCurrentData());
  const currentYear = useAppStore(state => state.currentYear);
  const showPredictionOnMap = useAppStore(state => state.showPredictionOnMap);

  const centerX = width / 2;
  const centerY = height / 2;
  const mapRadius = Math.min(width, height) / 2 - 40;

  const polarToCartesian = (lat: number, lon: number) => {
    const normalizedLat = (lat + 90) / 60;
    const radius = (1 - normalizedLat) * mapRadius;
    const angle = (lon * Math.PI) / 180;
    return {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!canvas || !overlayCanvas) return;

    const ctx = canvas.getContext('2d');
    const overlayCtx = overlayCanvas.getContext('2d');
    if (!ctx || !overlayCtx) return;

    ctx.clearRect(0, 0, width, height);
    overlayCtx.clearRect(0, 0, width, height);

    drawAntarcticaContinent(ctx, centerX, centerY, mapRadius);

    if (currentData) {
      drawHeatmap(ctx, currentData.grid, mapRadius);
    }

    drawOverlay(overlayCtx, centerX, centerY, mapRadius);

  }, [currentData, width, height, centerX, centerY, mapRadius]);

  const drawAntarcticaContinent = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number
  ) => {
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    gradient.addColorStop(0, '#1e293b');
    gradient.addColorStop(0.6, '#334155');
    gradient.addColorStop(1, '#0f172a');

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.strokeStyle = 'rgba(100, 116, 139, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 5; i++) {
      const r = (radius * i) / 6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let angle = 0; angle < 360; angle += 30) {
      const rad = (angle * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(
        cx + radius * Math.cos(rad),
        cy + radius * Math.sin(rad)
      );
      ctx.stroke();
    }
  };

  const drawHeatmap = (
    ctx: CanvasRenderingContext2D,
    grid: OzoneGridCell[][],
    radius: number
  ) => {
    const cellSize = (radius * 2) / grid.length;

    for (let i = 0; i < grid.length; i++) {
      for (let j = 0; j < grid[i].length; j++) {
        const cell = grid[i][j];
        const pos = polarToCartesian(cell.lat, cell.lon);

        const dx = pos.x - centerX;
        const dy = pos.y - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= radius) {
          const color = getConcentrationColor(cell.value);
          const opacity = getConcentrationOpacity(cell.value);

          ctx.beginPath();
          ctx.arc(pos.x, pos.y, cellSize / 2 + 2, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.globalAlpha = opacity;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
    }

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.65, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const drawOverlay = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number
  ) => {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    const directions = ['0°', '90°E', '180°', '90°W'];
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    directions.forEach((dir, i) => {
      const angle = (i * Math.PI) / 2;
      const x = cx + (radius + 20) * Math.cos(angle);
      const y = cy + (radius + 20) * Math.sin(angle);
      ctx.fillText(dir, x, y);
    });

    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.font = '10px monospace';
    ctx.fillText('SP', cx, cy + 15);
  };

  const colorLegend = useMemo(() => {
    return COLOR_SCALE.slice().reverse().map((item, i) => ({
      ...item,
      label: i === 0 ? `${item.value}+ DU` :
             i === COLOR_SCALE.length - 1 ? `< ${item.value} DU` :
             `${item.value} DU`
    }));
  }, []);

  return (
    <div className="relative">
      <AnimatePresence>
        {showPredictionOnMap && currentYear > 2023 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-10 px-4 py-2 bg-amber-500/20 border border-amber-500/50 rounded-full"
          >
            <span className="text-amber-400 text-sm font-medium">
              🔮 预测数据模式
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative rounded-2xl overflow-hidden bg-slate-900/50 backdrop-blur-sm border border-slate-700/50 shadow-2xl">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="block"
        />
        <canvas
          ref={overlayCanvasRef}
          width={width}
          height={height}
          className="absolute top-0 left-0 pointer-events-none"
        />

        <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-sm rounded-lg p-3 border border-slate-700/50">
          <div className="text-xs text-slate-400 mb-2 font-medium">臭氧浓度 (DU)</div>
          <div className="flex flex-col gap-1">
            {colorLegend.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-sm"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-slate-300 font-mono">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 pt-2 border-t border-slate-700">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-red-500 border-dashed" style={{ borderStyle: 'dashed', height: '2px' }} />
              <span className="text-xs text-red-400">220 DU 阈值线</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
