interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}

export const ebbinghaus: IllusionRenderer = {
  render(canvas, params) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w, h) / 500;

    const centerSize = (params.centerSize ?? 25) * scale;
    const surroundDiff = (params.surroundSize ?? 25) * scale;

    const leftCx = w * 0.3;
    const rightCx = w * 0.7;
    const cy = h * 0.5;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const largeR = centerSize + surroundDiff * 0.8;
    const smallR = Math.max(3, centerSize * 0.25 + surroundDiff * 0.15);
    const surroundCount = 6;
    const leftDist = centerSize + largeR + 8 * scale;
    const rightDist = centerSize + smallR + 6 * scale;

    const drawSurround = (cx: number, cy: number, dist: number, r: number, color: string) => {
      ctx.fillStyle = color;
      for (let i = 0; i < surroundCount; i++) {
        const a = (i / surroundCount) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    ctx.fillStyle = '#3a3a5c';
    drawSurround(leftCx, cy, leftDist, largeR, '#3a3a5c');

    ctx.fillStyle = '#3a3a5c';
    drawSurround(rightCx, cy, rightDist, smallR, '#3a3a5c');

    ctx.fillStyle = '#e06040';
    ctx.beginPath();
    ctx.arc(leftCx, cy, centerSize, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(rightCx, cy, centerSize, 0, Math.PI * 2);
    ctx.fill();
  },

  animate(canvas, params) {
    let frame = 0;
    let animId: number;
    const baseSurroundSize = params.surroundSize ?? 25;

    const loop = () => {
      frame++;
      const pulse = Math.sin(frame * 0.025) * 8;
      this.render!(canvas, { ...params, surroundSize: baseSurroundSize + pulse });
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animId);
  },

  reveal(canvas) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w, h) / 500;
    const centerSize = 25 * scale;

    const leftCx = w * 0.3;
    const rightCx = w * 0.7;
    const cy = h * 0.5;

    ctx.strokeStyle = 'rgba(50, 150, 255, 0.9)';
    ctx.lineWidth = Math.max(2, w / 300);
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(leftCx, cy);
    ctx.lineTo(rightCx, cy);
    ctx.stroke();

    ctx.fillStyle = 'rgba(50, 150, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(leftCx, cy, centerSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(50, 150, 255, 1)';
    ctx.lineWidth = Math.max(2, w / 250);
    ctx.stroke();

    ctx.fillStyle = 'rgba(50, 150, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(rightCx, cy, centerSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(50, 150, 255, 1)';
    ctx.stroke();

    const barH = Math.max(4, scale * 4);
    ctx.fillStyle = 'rgba(220, 50, 50, 0.85)';
    ctx.fillRect(leftCx - centerSize, cy - h * 0.2 - barH / 2, centerSize * 2, barH);
    ctx.fillRect(rightCx - centerSize, cy - h * 0.2 - barH / 2, centerSize * 2, barH);

    const fontSize = Math.max(12, w / 30);
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = 'rgba(220, 50, 50, 0.9)';
    ctx.textAlign = 'center';
    ctx.fillText('Both center circles are identical', w / 2, h * 0.88);
  },
};
