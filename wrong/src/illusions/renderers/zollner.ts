interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}

export const zollner: IllusionRenderer = {
  render(canvas, params) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w, h) / 500;

    const lineCount = Math.round(params.lineCount ?? 6);
    const tickAngle = (params.tickAngle ?? 35) * Math.PI / 180;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const margin = w * 0.12;
    const spacing = (w - margin * 2) / (lineCount - 1);
    const lineTop = h * 0.1;
    const lineBot = h * 0.9;
    const tickLen = spacing * 0.45;
    const tickSpacing = Math.max(8, scale * 10);

    ctx.strokeStyle = '#1a1a2e';
    ctx.lineWidth = Math.max(2, scale * 2);
    ctx.lineCap = 'round';

    for (let i = 0; i < lineCount; i++) {
      const x = margin + i * spacing;

      ctx.beginPath();
      ctx.moveTo(x, lineTop);
      ctx.lineTo(x, lineBot);
      ctx.stroke();

      const direction = i % 2 === 0 ? 1 : -1;
      const tdx = Math.cos(tickAngle) * tickLen * direction;
      const tdy = Math.sin(tickAngle) * tickLen;

      ctx.lineWidth = Math.max(1.5, scale * 1.8);

      for (let y = lineTop + tickSpacing; y < lineBot; y += tickSpacing) {
        ctx.beginPath();
        ctx.moveTo(x - tdx, y - tdy);
        ctx.lineTo(x + tdx, y + tdy);
        ctx.stroke();
      }

      ctx.lineWidth = Math.max(2, scale * 2);
    }
  },

  animate(canvas, params) {
    let frame = 0;
    let animId: number;
    const baseTickAngle = params.tickAngle ?? 35;

    const loop = () => {
      frame++;
      const oscillation = Math.sin(frame * 0.02) * 15;
      const currentAngle = Math.max(15, Math.min(60, baseTickAngle + oscillation));
      this.render!(canvas, { ...params, tickAngle: currentAngle });
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animId);
  },

  reveal(canvas) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;

    const margin = w * 0.12;

    ctx.strokeStyle = 'rgba(220, 50, 50, 0.8)';
    ctx.lineWidth = Math.max(2, w / 400);
    ctx.setLineDash([]);

    const refY1 = h * 0.2;
    const refY2 = h * 0.5;
    const refY3 = h * 0.8;
    const lineCount = 6;
    const spacing = (w - margin * 2) / (lineCount - 1);

    [refY1, refY2, refY3].forEach(y => {
      const firstX = margin;
      const lastX = margin + (lineCount - 1) * spacing;
      ctx.beginPath();
      ctx.moveTo(firstX, y);
      ctx.lineTo(lastX, y);
      ctx.stroke();
    });

    const markerR = Math.max(4, w / 120);
    ctx.fillStyle = 'rgba(50, 150, 255, 0.9)';

    [refY1, refY2, refY3].forEach(y => {
      for (let i = 0; i < lineCount; i++) {
        const x = margin + i * spacing;
        ctx.beginPath();
        ctx.arc(x, y, markerR, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const fontSize = Math.max(12, w / 30);
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = 'rgba(220, 50, 50, 0.9)';
    ctx.textAlign = 'center';
    ctx.fillText('All vertical lines are parallel', w / 2, h * 0.96);
  },
};
