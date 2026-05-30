interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}

export const mullerLyer: IllusionRenderer = {
  render(canvas, params) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;

    const angle = (params.angle ?? 35) * Math.PI / 180;
    const finLen = (params.finLen ?? 30) * Math.min(w, h) / 500;

    const lineLen = w * 0.5;
    const cx = w / 2;
    const line1Y = h * 0.35;
    const line2Y = h * 0.65;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = Math.max(2, w / 300);
    ctx.strokeStyle = '#1a1a2e';
    ctx.lineCap = 'round';

    const drawOutwardFins = (x1: number, x2: number, y: number) => {
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();

      const dx = Math.cos(angle) * finLen;
      const dy = Math.sin(angle) * finLen;

      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x1 - dx, y - dy);
      ctx.moveTo(x1, y);
      ctx.lineTo(x1 - dx, y + dy);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2, y);
      ctx.lineTo(x2 + dx, y - dy);
      ctx.moveTo(x2, y);
      ctx.lineTo(x2 + dx, y + dy);
      ctx.stroke();
    };

    const drawInwardFins = (x1: number, x2: number, y: number) => {
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();

      const dx = Math.cos(angle) * finLen;
      const dy = Math.sin(angle) * finLen;

      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x1 + dx, y - dy);
      ctx.moveTo(x1, y);
      ctx.lineTo(x1 + dx, y + dy);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2, y);
      ctx.lineTo(x2 - dx, y - dy);
      ctx.moveTo(x2, y);
      ctx.lineTo(x2 - dx, y + dy);
      ctx.stroke();
    };

    const halfLen = lineLen / 2;
    const leftX = cx - halfLen;
    const rightX = cx + halfLen;

    drawOutwardFins(leftX, rightX, line1Y);
    drawInwardFins(leftX, rightX, line2Y);
  },

  animate(canvas, params) {
    let frame = 0;
    let animId: number;
    const baseAngle = (params.angle ?? 35);

    const loop = () => {
      frame++;
      const oscillation = Math.sin(frame * 0.02) * 20;
      const currentAngle = Math.max(15, Math.min(60, baseAngle + oscillation));
      this.render!(canvas, { ...params, angle: currentAngle });
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animId);
  },

  reveal(canvas) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;

    const lineLen = w * 0.5;
    const cx = w / 2;
    const line1Y = h * 0.35;
    const line2Y = h * 0.65;
    const halfLen = lineLen / 2;
    const leftX = cx - halfLen;
    const rightX = cx + halfLen;

    ctx.setLineDash([8, 6]);
    ctx.lineWidth = Math.max(2, w / 400);
    ctx.strokeStyle = 'rgba(220, 50, 50, 0.85)';

    ctx.beginPath();
    ctx.moveTo(leftX, line1Y);
    ctx.lineTo(leftX, line2Y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(rightX, line1Y);
    ctx.lineTo(rightX, line2Y);
    ctx.stroke();

    ctx.setLineDash([]);

    const markerR = Math.max(4, w / 120);
    ctx.fillStyle = 'rgba(50, 150, 255, 0.9)';

    [leftX, rightX].forEach(x => {
      [line1Y, line2Y].forEach(y => {
        ctx.beginPath();
        ctx.arc(x, y, markerR, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    const fontSize = Math.max(12, w / 30);
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = 'rgba(220, 50, 50, 0.9)';
    ctx.textAlign = 'center';
    ctx.fillText('Both lines are equal length', cx, h * 0.88);
  },
};
