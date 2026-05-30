interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}

export const cafeWall: IllusionRenderer = {
  render(canvas, params) {
    const ctx = canvas.getContext('2d')!;
    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w, h) / 500;

    const rows = Math.round(params.rows ?? 5);
    const offset = params.offset ?? 0.5;
    const gapWidth = (params.gapWidth ?? 3) * scale;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    const margin = w * 0.06;
    const tileAreaW = w - margin * 2;
    const tileH = (h - margin * 2) / rows - gapWidth;
    const tileW = tileH * 1.6;
    const mortarColor = '#888888';

    for (let r = 0; r < rows; r++) {
      const rowTop = margin + r * (tileH + gapWidth);

      ctx.fillStyle = mortarColor;
      ctx.fillRect(margin, rowTop, tileAreaW, gapWidth);

      ctx.fillRect(margin, rowTop + tileH + gapWidth, tileAreaW, gapWidth);

      const rowOffset = r % 2 === 0 ? 0 : tileW * offset;
      const startTile = -2;

      let tileIdx = startTile;
      let x = margin + rowOffset + tileIdx * tileW;

      while (x < margin + tileAreaW + tileW) {
        const drawX = x;
        const drawRight = drawX + tileW;
        const clampedLeft = Math.max(margin, drawX);
        const clampedRight = Math.min(margin + tileAreaW, drawRight);
        const isBlack = tileIdx % 2 === 0;

        if (clampedRight > clampedLeft) {
          ctx.fillStyle = isBlack ? '#1a1a2e' : '#f0f0f0';
          ctx.fillRect(clampedLeft, rowTop + gapWidth, clampedRight - clampedLeft, tileH);
        }

        tileIdx++;
        x = margin + rowOffset + tileIdx * tileW;
      }
    }
  },

  animate(canvas, params) {
    let frame = 0;
    let animId: number;
    const baseOffset = params.offset ?? 0.5;

    const loop = () => {
      frame++;
      const drift = (Math.sin(frame * 0.015) * 0.3);
      const currentOffset = Math.max(0.1, Math.min(0.8, baseOffset + drift));
      this.render!(canvas, { ...params, offset: currentOffset });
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
    const rows = 5;
    const margin = w * 0.06;
    const tileH = (h - margin * 2) / rows - 3 * scale;

    const colors = [
      'rgba(220, 50, 50, 0.9)',
      'rgba(50, 150, 255, 0.9)',
      'rgba(50, 200, 80, 0.9)',
      'rgba(255, 165, 0, 0.9)',
      'rgba(150, 50, 200, 0.9)',
    ];

    for (let r = 0; r < rows; r++) {
      const rowTop = margin + r * (tileH + 3 * scale);
      const mortarY = rowTop + 1.5 * scale;

      ctx.strokeStyle = colors[r % colors.length];
      ctx.lineWidth = Math.max(2, scale * 2);
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.moveTo(margin, mortarY);
      ctx.lineTo(w - margin, mortarY);
      ctx.stroke();

      const bottomMortarY = rowTop + tileH + 3 * scale + 1.5 * scale;
      if (r < rows - 1) {
        ctx.beginPath();
        ctx.moveTo(margin, bottomMortarY);
        ctx.lineTo(w - margin, bottomMortarY);
        ctx.stroke();
      }
    }

    const fontSize = Math.max(12, w / 30);
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = 'rgba(220, 50, 50, 0.9)';
    ctx.textAlign = 'center';
    ctx.fillText('All mortar lines are perfectly horizontal', w / 2, h * 0.97);
  },
};
