import { useEffect, useRef } from 'react';
import { drawGrid, drawAxes, drawHeatmap, drawText, drawWaveform, clearCanvas } from '../../utils/canvas/renderer';
import { heatColor } from '../../utils/canvas/particles';
import { useCanvas } from '../../hooks/useCanvas';
import type { FoldDiagramProps } from '../../types/components';

export default function FoldDiagram({
  foldedData,
  phase,
  title = '周期折叠图',
  className = ''
}: FoldDiagramProps) {
  const { canvasRef, getContext, handleResize } = useCanvas({
    responsive: true,
    onResize: () => render()
  });
  
  const dataRef = useRef({ foldedData, phase });

  useEffect(() => {
    dataRef.current = { foldedData, phase };
    render();
  }, [foldedData, phase]);

  const render = () => {
    const context = getContext();
    if (!context) return;

    const { ctx, width, height } = context;
    clearCanvas(ctx, width, height);

    const padding = { left: 80, right: 30, top: 60, bottom: 80 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    drawGrid(ctx, width, height, 40, '#2a3150', 0.2);

    if (foldedData.length > 0 && phase.length > 0) {
      const numSubInts = foldedData.length;
      const numBins = foldedData[0].length;

      let maxVal = -Infinity;
      let minVal = Infinity;
      for (let i = 0; i < numSubInts; i++) {
        for (let j = 0; j < numBins; j++) {
          maxVal = Math.max(maxVal, foldedData[i][j]);
          minVal = Math.min(minVal, foldedData[i][j]);
        }
      }
      const range = maxVal - minVal || 1;

      const normalizedData: number[][] = [];
      for (let i = 0; i < numSubInts; i++) {
        normalizedData[i] = [];
        for (let j = 0; j < numBins; j++) {
          normalizedData[i][j] = (foldedData[i][j] - minVal) / range;
        }
      }

      const heatmapHeight = chartHeight * 0.6;
      const profileHeight = chartHeight * 0.35;
      const gap = chartHeight * 0.05;

      drawHeatmap(
        ctx,
        normalizedData,
        padding.left,
        padding.top,
        chartWidth,
        heatmapHeight,
        heatColor
      );

      const profileData: number[] = new Array(numBins).fill(0);
      for (let j = 0; j < numBins; j++) {
        let sum = 0;
        for (let i = 0; i < numSubInts; i++) {
          sum += foldedData[i][j];
        }
        profileData[j] = sum / numSubInts;
      }

      const profileY = padding.top + heatmapHeight + gap + profileHeight;
      drawWaveform(
        ctx,
        profileData,
        padding.left,
        profileY,
        chartWidth,
        profileHeight,
        '#00d4ff',
        2
      );

      ctx.save();
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.strokeRect(
        padding.left,
        padding.top,
        chartWidth,
        heatmapHeight
      );
      ctx.restore();

      const profileMax = Math.max(...profileData);
      const profileMin = Math.min(...profileData);
      for (let i = 0; i <= 4; i++) {
        const y = profileY - (i / 4) * profileHeight;
        const val = profileMin + (i / 4) * (profileMax - profileMin);
        
        drawText(
          ctx,
          val.toFixed(2),
          padding.left - 10,
          y + 4,
          '#e8ecff',
          10,
          'right',
          'middle'
        );
      }

      for (let i = 0; i <= numSubInts; i += Math.ceil(numSubInts / 5)) {
        const y = padding.top + (i / numSubInts) * heatmapHeight;
        
        drawText(
          ctx,
          i.toString(),
          padding.left - 10,
          y + 4,
          '#e8ecff',
          10,
          'right',
          'middle'
        );
      }

      const numPhaseTicks = 5;
      for (let i = 0; i <= numPhaseTicks; i++) {
        const x = padding.left + (i / numPhaseTicks) * chartWidth;
        const phaseVal = (i / numPhaseTicks).toFixed(2);
        
        drawText(
          ctx,
          phaseVal,
          x,
          height - padding.bottom + 20,
          '#e8ecff',
          11,
          'center'
        );
      }

      drawAxes(
        ctx,
        padding.left,
        height - padding.bottom,
        chartWidth,
        0,
        '相位',
        ''
      );

      drawText(
        ctx,
        '子积分',
        padding.left - 65,
        padding.top + heatmapHeight / 2,
        '#e8ecff',
        12,
        'center',
        'middle'
      );

      ctx.save();
      ctx.translate(padding.left - 50, padding.top + heatmapHeight / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#e8ecff';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('子积分', 0, 0);
      ctx.restore();

      drawText(
        ctx,
        '强度',
        padding.left - 65,
        profileY - profileHeight / 2,
        '#e8ecff',
        12,
        'center',
        'middle'
      );

      ctx.save();
      ctx.translate(padding.left - 50, profileY - profileHeight / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#00d4ff';
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('平均强度', 0, 0);
      ctx.restore();

      const colorbarX = padding.left + chartWidth + 10;
      const colorbarWidth = 15;
      const colorbarHeight = heatmapHeight;
      
      for (let i = 0; i < colorbarHeight; i++) {
        const val = 1 - i / colorbarHeight;
        ctx.fillStyle = heatColor(val);
        ctx.fillRect(colorbarX, padding.top + i, colorbarWidth, 1);
      }
      
      ctx.strokeStyle = '#4a9eff';
      ctx.lineWidth = 1;
      ctx.strokeRect(colorbarX, padding.top, colorbarWidth, colorbarHeight);

      drawText(
        ctx,
        '强',
        colorbarX + colorbarWidth / 2,
        padding.top - 5,
        '#e8ecff',
        10,
        'center',
        'bottom'
      );
      drawText(
        ctx,
        '弱',
        colorbarX + colorbarWidth / 2,
        padding.top + colorbarHeight + 15,
        '#e8ecff',
        10,
        'center',
        'top'
      );
    }

    drawText(
      ctx,
      title,
      width / 2,
      30,
      '#e8ecff',
      16,
      'center'
    );
  };

  return (
    <div className={`glass-card p-1 ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full rounded-xl"
        style={{ minHeight: '400px' }}
      />
    </div>
  );
}
