import React, { useRef, useEffect, useCallback, useState } from 'react';
import { Cell, CellState } from '../engine/types';
import { getCellColor } from '../utils/color';
import { CELL_LABELS } from '../engine/constants';

interface SandboxCanvasProps {
  getGrid: () => Cell[][];
  getSize: () => number;
  isRunning: boolean;
  hoveredCell: { x: number; y: number } | null;
  setHoveredCell: (cell: { x: number; y: number } | null) => void;
  brushState: CellState | null;
  setCellState: (x: number, y: number, state: CellState) => void;
}

export const SandboxCanvas: React.FC<SandboxCanvasProps> = ({
  getGrid,
  getSize,
  isRunning,
  hoveredCell,
  setHoveredCell,
  brushState,
  setCellState,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 600, height: 600 });

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const size = Math.min(rect.width - 32, rect.height - 32, 700);
        setCanvasSize({ width: size, height: size });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grid = getGrid();
    const size = getSize();
    const cellSize = canvasSize.width / size;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let x = 0; x < size; x++) {
      for (let y = 0; y < size; y++) {
        const cell = grid[x][y];
        const color = getCellColor(cell.state, cell.vegetation, cell.erosion);
        
        const px = y * cellSize;
        const py = x * cellSize;

        ctx.fillStyle = color;
        ctx.fillRect(px, py, cellSize + 0.5, cellSize + 0.5);

        const elevation = cell.elevation / 100;
        if (elevation > 0.5) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(elevation - 0.5) * 0.15})`;
          ctx.fillRect(px, py, cellSize + 0.5, cellSize + 0.5);
        } else if (elevation < 0.3) {
          ctx.fillStyle = `rgba(0, 0, 0, ${(0.3 - elevation) * 0.1})`;
          ctx.fillRect(px, py, cellSize + 0.5, cellSize + 0.5);
        }
      }
    }

    ctx.strokeStyle = 'rgba(139, 105, 20, 0.15)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= size; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    if (hoveredCell) {
      const px = hoveredCell.y * cellSize;
      const py = hoveredCell.x * cellSize;
      ctx.strokeStyle = 'rgba(46, 125, 50, 0.8)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, py + 1, cellSize - 2, cellSize - 2);
    }
  }, [getGrid, getSize, canvasSize, hoveredCell]);

  useEffect(() => {
    render();
    let animationId: number;
    
    const loop = () => {
      render();
      animationId = requestAnimationFrame(loop);
    };
    
    if (isRunning) {
      animationId = requestAnimationFrame(loop);
    }
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [isRunning, render]);

  useEffect(() => {
    render();
  }, [render]);

  const getCellFromEvent = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor(((e.clientY - rect.top) * scaleY) / (canvasSize.height / getSize()));
    const y = Math.floor(((e.clientX - rect.left) * scaleX) / (canvasSize.width / getSize()));

    const size = getSize();
    if (x >= 0 && x < size && y >= 0 && y < size) {
      return { x, y };
    }
    return null;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cell = getCellFromEvent(e);
    setHoveredCell(cell);

    if (isDrawing && brushState && cell) {
      setCellState(cell.x, cell.y, brushState);
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (brushState) {
      setIsDrawing(true);
      const cell = getCellFromEvent(e);
      if (cell) {
        setCellState(cell.x, cell.y, brushState);
      }
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const handleMouseLeave = () => {
    setHoveredCell(null);
    setIsDrawing(false);
  };

  const grid = getGrid();
  const hoveredCellData = hoveredCell ? grid[hoveredCell.x][hoveredCell.y] : null;

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 rounded-2xl p-4 shadow-inner border-4 border-amber-200"
    >
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
      
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={canvasSize.width}
          height={canvasSize.height}
          className="rounded-lg shadow-2xl cursor-crosshair"
          style={{ imageRendering: 'pixelated' }}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        />
        
        {hoveredCellData && hoveredCell && (
          <div 
            className="absolute bg-amber-900/95 text-amber-50 px-3 py-2 rounded-lg text-xs shadow-xl pointer-events-none z-10 border border-amber-700"
            style={{
              left: `${(hoveredCell.y / getSize()) * canvasSize.width + 10}px`,
              top: `${(hoveredCell.x / getSize()) * canvasSize.height + 10}px`,
            }}
          >
            <div className="font-bold text-amber-200 mb-1">{CELL_LABELS[hoveredCellData.state]}</div>
            <div className="space-y-0.5">
              <div className="flex justify-between gap-4">
                <span className="text-amber-300">植被:</span>
                <span className="text-green-400 font-mono">{hoveredCellData.vegetation.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-amber-300">侵蚀:</span>
                <span className="text-orange-400 font-mono">{hoveredCellData.erosion.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-amber-300">湿度:</span>
                <span className="text-blue-400 font-mono">{hoveredCellData.moisture.toFixed(0)}%</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-amber-300">海拔:</span>
                <span className="text-amber-400 font-mono">{hoveredCellData.elevation.toFixed(0)}m</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
