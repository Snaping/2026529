import { useEffect, useRef } from 'react';
import { drawGrid, drawAxes, drawHistogram, drawText, clearCanvas } from '../../utils/canvas/renderer';
import { useCanvas } from '../../hooks/useCanvas';
import type { SpectrumChartProps } from '../../types/components';

export default function SpectrumChart({
  frequencies,
  magnitudes,
  highlightPeak = true,
  title = '频谱分析',
  unit = 'Hz',
  className = ''
}: SpectrumChartProps) {
  const { canvasRef, getContext, dimensions, handleResize } = useCanvas({
    responsive: true,
    onResize: () => render()
  });
  
  const dataRef = useRef({ frequencies, magnitudes });

  useEffect(() => {
    dataRef.current = { frequencies, magnitudes };
    render();
  }, [frequencies, magnitudes]);

  const render = () => {
    const context = getContext();
    if (!context) return;

    const { ctx, width, height } = context;
    clearCanvas(ctx, width, height);

    const padding = { left: 60, right: 30, top: 50, bottom: 50 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    drawGrid(ctx, width, height, 40, '#2a3150', 0.2);

    drawAxes(
      ctx,
      padding.left,
      height - padding.bottom,
      chartWidth,
      chartHeight,
      '频率 (MHz)',
      '幅度'
    );

    if (magnitudes.length > 0 && frequencies.length > 0) {
      const maxMag = Math.max(...magnitudes) * 1.1;
      const minFreq = frequencies[0];
      const maxFreq = frequencies[frequencies.length - 1];

      const displayData = magnitudes.map((mag) => mag / maxMag);

      drawHistogram(
        ctx,
        displayData,
        padding.left + 1,
        height - padding.bottom - 1,
        chartWidth - 2,
        chartHeight - 2,
        '#00d4ff'
      );

      if (highlightPeak) {
        let peakIndex = 0;
        let peakValue = 0;
        for (let i = 1; i < magnitudes.length - 1; i++) {
          if (magnitudes[i] > peakValue && magnitudes[i] > magnitudes[i - 1] && magnitudes[i] > magnitudes[i + 1]) {
            peakValue = magnitudes[i];
            peakIndex = i;
          }
        }

        if (peakIndex > 0) {
          const peakX = padding.left + (peakIndex / magnitudes.length) * chartWidth;
          const peakY = height - padding.bottom - (peakValue / maxMag) * chartHeight;

          ctx.save();
          ctx.strokeStyle = '#ffd700';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(peakX, height - padding.bottom);
          ctx.lineTo(peakX, peakY);
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.fillStyle = '#ffd700';
          ctx.beginPath();
          ctx.arc(peakX, peakY, 6, 0, Math.PI * 2);
          ctx.fill();

          ctx.shadowColor = '#ffd700';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(peakX, peakY, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          const peakFreq = frequencies[peakIndex];
          drawText(
            ctx,
            `峰值: ${peakFreq.toFixed(1)} ${unit}`,
            peakX,
            peakY - 15,
            '#ffd700',
            12,
            'center'
          );
        }
      }

      const numTicks = 5;
      for (let i = 0; i <= numTicks; i++) {
        const x = padding.left + (i / numTicks) * chartWidth;
        const freq = minFreq + (i / numTicks) * (maxFreq - minFreq);
        
        drawText(
          ctx,
          freq.toFixed(0),
          x,
          height - padding.bottom + 20,
          '#e8ecff',
          11,
          'center'
        );
      }

      for (let i = 0; i <= 4; i++) {
        const y = height - padding.bottom - (i / 4) * chartHeight;
        const mag = (i / 4) * maxMag;
        
        drawText(
          ctx,
          mag.toFixed(2),
          padding.left - 10,
          y + 4,
          '#e8ecff',
          11,
          'right',
          'middle'
        );
      }
    }

    drawText(
      ctx,
      title,
      width / 2,
      25,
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
        style={{ minHeight: '300px' }}
      />
    </div>
  );
}
