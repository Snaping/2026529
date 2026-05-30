export const peripheralDrift = {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(w, h) * 0.45;
    const rings = Math.floor(params.rings ?? 4);
    const contrast = params.contrast ?? 0.9;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, w, h);

    const segCount = 32;
    const colors = [
      `rgba(0, 0, 0, ${contrast})`,
      `rgba(120, 120, 130, ${contrast})`,
      `rgba(255, 255, 255, ${contrast})`,
      `rgba(60, 60, 70, ${contrast})`,
    ];

    for (let r = rings; r >= 1; r--) {
      const innerR = maxR * (r - 1) / rings;
      const outerR = maxR * r / rings;

      for (let s = 0; s < segCount; s++) {
        const baseAngle = (s / segCount) * Math.PI * 2;
        const segmentAngle = Math.PI * 2 / segCount;
        const subAngle = segmentAngle / 4;

        for (let c = 0; c < 4; c++) {
          const startAngle = baseAngle + subAngle * c;
          const endAngle = startAngle + subAngle;

          ctx.beginPath();
          ctx.arc(cx, cy, outerR, startAngle, endAngle);
          ctx.arc(cx, cy, innerR, endAngle, startAngle, true);
          ctx.closePath();
          ctx.fillStyle = colors[c];
          ctx.fill();
        }
      }
    }
  },

  reveal: (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(w, h) * 0.45;

    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 8;
      for (let r = 1; r <= 4; r++) {
        const dist = maxR * (r - 0.5) / 4;
        const x = cx + Math.cos(angle) * dist;
        const y = cy + Math.sin(angle) * dist;

        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("对齐标记显示：图案静止，漂移是错觉", cx, 30);
  },
};
