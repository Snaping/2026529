import React, { useRef, useEffect, useState, useCallback } from 'react';
import { FEMResult, BeamParams, ViewState } from '@/types';
import { getStressColor } from '@/utils/colors';

interface CanvasViewerProps {
  result: FEMResult;
  params: BeamParams;
  showMesh: boolean;
  showNodes: boolean;
  showOriginal: boolean;
  showStressContour: boolean;
  deflectionScale: number;
}

export const CanvasViewer: React.FC<CanvasViewerProps> = ({
  result,
  params,
  showMesh,
  showNodes,
  showOriginal,
  showStressContour,
  deflectionScale,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [viewState, setViewState] = useState<ViewState>({
    zoom: 1,
    panX: 0,
    panY: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

  const { nodes, elements, minStress, maxStress } = result;
  const { length, height } = params;

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const heightCanvas = rect.height;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, heightCanvas);

    drawGrid(ctx, width, heightCanvas);

    const margin = { left: 80, right: 80, top: 100, bottom: 100 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = heightCanvas - margin.top - margin.bottom;

    const scaleX = plotWidth / length;
    const scaleY = plotHeight / (height * 20);
    const scale = Math.min(scaleX, scaleY) * viewState.zoom;

    const centerX = width / 2 + viewState.panX;
    const centerY = heightCanvas / 2 + viewState.panY;

    ctx.save();
    ctx.translate(centerX - (length * scale) / 2, centerY);

    if (showOriginal) {
      drawOriginalBeam(ctx, elements, nodes, scale, height);
    }

    if (showStressContour) {
      drawStressContour(ctx, elements, nodes, scale, height, deflectionScale, minStress, maxStress);
    } else {
      drawDeformedBeam(ctx, elements, nodes, scale, height, deflectionScale);
    }

    if (showMesh) {
      drawMesh(ctx, elements, nodes, scale, deflectionScale);
    }

    if (showNodes) {
      drawNodes(ctx, nodes, scale, deflectionScale);
    }

    drawSupports(ctx, nodes, scale);
    drawLoadArrow(ctx, nodes, scale, deflectionScale, params.load);

    ctx.restore();

    if (showStressContour) {
      drawColorBar(ctx, width, heightCanvas, minStress, maxStress);
    }
  }, [
    result,
    params,
    viewState,
    showMesh,
    showNodes,
    showOriginal,
    showStressContour,
    deflectionScale,
    length,
    height,
    nodes,
    elements,
    minStress,
    maxStress,
  ]);

  useEffect(() => {
    render();

    const handleResize = () => render();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [render]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setViewState((prev) => ({
      ...prev,
      zoom: Math.max(0.1, Math.min(5, prev.zoom * delta)),
    }));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMousePos.x;
    const dy = e.clientY - lastMousePos.y;
    setViewState((prev) => ({
      ...prev,
      panX: prev.panX + dx,
      panY: prev.panY + dy,
    }));
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const resetView = () => {
    setViewState({ zoom: 1, panX: 0, panY: 0 });
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full bg-slate-900 rounded-lg overflow-hidden"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
    >
      <canvas ref={canvasRef} className="w-full h-full" />

      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button
          onClick={() => setViewState((prev) => ({ ...prev, zoom: prev.zoom * 1.2 }))}
          className="w-8 h-8 bg-slate-800 hover:bg-slate-700 text-white rounded flex items-center justify-center transition-colors"
        >
          +
        </button>
        <button
          onClick={() => setViewState((prev) => ({ ...prev, zoom: prev.zoom * 0.8 }))}
          className="w-8 h-8 bg-slate-800 hover:bg-slate-700 text-white rounded flex items-center justify-center transition-colors"
        >
          -
        </button>
        <button
          onClick={resetView}
          className="w-8 h-8 bg-slate-800 hover:bg-slate-700 text-white rounded flex items-center justify-center text-xs transition-colors"
        >
          ⟲
        </button>
      </div>

      <div className="absolute bottom-4 left-4 text-xs text-slate-400">
        <div>缩放: {(viewState.zoom * 100).toFixed(0)}%</div>
        <div>滚轮缩放 | 拖拽平移</div>
      </div>
    </div>
  );
};

function drawGrid(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.3)';
  ctx.lineWidth = 0.5;

  const gridSize = 40;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
}

function drawOriginalBeam(
  ctx: CanvasRenderingContext2D,
  elements: any[],
  nodes: any[],
  scale: number,
  height: number
) {
  ctx.fillStyle = 'rgba(100, 116, 139, 0.3)';
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)';
  ctx.lineWidth = 1;

  const h = height * scale * 0.5;
  const startNode = nodes[0];
  const endNode = nodes[nodes.length - 1];

  ctx.beginPath();
  ctx.rect(startNode.x * scale, -h, (endNode.x - startNode.x) * scale, h * 2);
  ctx.fill();
  ctx.stroke();
}

function drawDeformedBeam(
  ctx: CanvasRenderingContext2D,
  elements: any[],
  nodes: any[],
  scale: number,
  height: number,
  deflectionScale: number
) {
  const h = height * scale * 0.5;

  ctx.fillStyle = '#3b82f6';
  ctx.strokeStyle = '#1d4ed8';
  ctx.lineWidth = 2;

  ctx.beginPath();

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const x = node.x * scale + (node.dx || 0) * scale * deflectionScale;
    const y = (node.dy || 0) * scale * deflectionScale - h;

    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  for (let i = nodes.length - 1; i >= 0; i--) {
    const node = nodes[i];
    const x = node.x * scale + (node.dx || 0) * scale * deflectionScale;
    const y = (node.dy || 0) * scale * deflectionScale + h;
    ctx.lineTo(x, y);
  }

  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawStressContour(
  ctx: CanvasRenderingContext2D,
  elements: any[],
  nodes: any[],
  scale: number,
  height: number,
  deflectionScale: number,
  minStress: number,
  maxStress: number
) {
  const h = height * scale * 0.5;

  elements.forEach((element) => {
    const node1 = nodes[element.node1];
    const node2 = nodes[element.node2];

    const x1 = node1.x * scale + (node1.dx || 0) * scale * deflectionScale;
    const y1 = (node1.dy || 0) * scale * deflectionScale;
    const x2 = node2.x * scale + (node2.dx || 0) * scale * deflectionScale;
    const y2 = (node2.dy || 0) * scale * deflectionScale;

    const avgStress = ((element.stressTop || 0) + (element.stressBottom || 0)) / 2;
    const color = getStressColor(avgStress, minStress, maxStress);

    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 0.5;

    ctx.beginPath();
    ctx.moveTo(x1, y1 - h);
    ctx.lineTo(x2, y2 - h);
    ctx.lineTo(x2, y2 + h);
    ctx.lineTo(x1, y1 + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}

function drawMesh(
  ctx: CanvasRenderingContext2D,
  elements: any[],
  nodes: any[],
  scale: number,
  deflectionScale: number
) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1;

  elements.forEach((element) => {
    const node1 = nodes[element.node1];
    const node2 = nodes[element.node2];

    const x1 = node1.x * scale + (node1.dx || 0) * scale * deflectionScale;
    const y1 = (node1.dy || 0) * scale * deflectionScale;
    const x2 = node2.x * scale + (node2.dx || 0) * scale * deflectionScale;
    const y2 = (node2.dy || 0) * scale * deflectionScale;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });
}

function drawNodes(
  ctx: CanvasRenderingContext2D,
  nodes: any[],
  scale: number,
  deflectionScale: number
) {
  nodes.forEach((node) => {
    const x = node.x * scale + (node.dx || 0) * scale * deflectionScale;
    const y = (node.dy || 0) * scale * deflectionScale;

    ctx.fillStyle = node.fixed?.y ? '#f59e0b' : '#06b6d4';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawSupports(ctx: CanvasRenderingContext2D, nodes: any[], scale: number) {
  nodes.forEach((node) => {
    if (!node.fixed) return;

    const x = node.x * scale;
    const y = 0;
    const size = 15;

    if (node.fixed.y && node.fixed.rotation) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x - size / 2, y, size, size);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.strokeRect(x - size / 2, y, size, size);

      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(x - size / 2 + i * 5, y + size);
        ctx.lineTo(x - size / 2 + i * 5 + 5, y + size + 8);
        ctx.stroke();
      }
    } else if (node.fixed.y) {
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - size / 2, y + size);
      ctx.lineTo(x + size / 2, y + size);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - size / 2, y + size);
      ctx.lineTo(x + size / 2, y + size);
      ctx.stroke();
    }
  });
}

function drawLoadArrow(
  ctx: CanvasRenderingContext2D,
  nodes: any[],
  scale: number,
  deflectionScale: number,
  load: number
) {
  const lastNode = nodes[nodes.length - 1];
  const x = lastNode.x * scale + (lastNode.dx || 0) * scale * deflectionScale;
  const y = (lastNode.dy || 0) * scale * deflectionScale;

  const arrowLength = Math.min(50, Math.abs(load) / 20);

  ctx.strokeStyle = '#ef4444';
  ctx.fillStyle = '#ef4444';
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(x, y - 30);
  ctx.lineTo(x, y - 30 + arrowLength);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x, y - 30 + arrowLength);
  ctx.lineTo(x - 8, y - 30 + arrowLength - 12);
  ctx.lineTo(x + 8, y - 30 + arrowLength - 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${(load / 1000).toFixed(1)} kN`, x, y - 40);
}

function drawColorBar(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  minStress: number,
  maxStress: number
) {
  const barWidth = 20;
  const barHeight = height - 260;
  const x = width - 50;
  const y = 160;

  const gradient = ctx.createLinearGradient(x, y + barHeight, x, y);
  const colors = ['#3b82f6', '#06b6d4', '#10b981', '#84cc16', '#eab308', '#f59e0b', '#ef4444'];
  colors.forEach((color, i) => {
    gradient.addColorStop(i / (colors.length - 1), color);
  });

  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, barWidth, barHeight);

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, barWidth, barHeight);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'left';

  const steps = 5;
  for (let i = 0; i <= steps; i++) {
    const stress = minStress + ((maxStress - minStress) * i) / steps;
    const yPos = y + barHeight - (barHeight * i) / steps;
    const label = formatStressLabel(stress);

    ctx.fillText(label, x + barWidth + 8, yPos + 4);

    ctx.beginPath();
    ctx.moveTo(x + barWidth, yPos);
    ctx.lineTo(x + barWidth + 4, yPos);
    ctx.stroke();
  }

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('应力', x - 5, y - 10);
}

function formatStressLabel(stress: number): string {
  if (Math.abs(stress) >= 1e6) {
    return (stress / 1e6).toFixed(1) + ' MPa';
  }
  if (Math.abs(stress) >= 1e3) {
    return (stress / 1e3).toFixed(1) + ' kPa';
  }
  return stress.toFixed(1) + ' Pa';
}
