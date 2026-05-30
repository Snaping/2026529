export const rotatingSnakes = {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(w, h) * 0.45;
    const rings = Math.floor(params.rings ?? 5);
    const segments = Math.floor(params.segments ?? 16);
    const contrast = params.contrast ?? 0.85;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, w, h);

    const colors = [
      `rgba(255, 255, 255, ${contrast})`,
      `rgba(50, 50, 60, ${contrast})`,
      `rgba(20, 20, 30, ${contrast})`,
      `rgba(180, 180, 190, ${contrast})`,
    ];

    for (let r = rings; r >= 1; r--) {
      const innerR = maxR * (r - 1) / rings;
      const outerR = maxR * r / rings;
      const reverse = r % 2 === 0;

      for (let s = 0; s < segments; s++) {
        const baseAngle = (s / segments) * Math.PI * 2;
        const segmentAngle = Math.PI * 2 / segments;
        const subAngle = segmentAngle / 4;

        for (let c = 0; c < 4; c++) {
          const colorIdx = reverse ? (3 - c) : c;
          const startAngle = baseAngle + subAngle * c;
          const endAngle = startAngle + subAngle;

          ctx.beginPath();
          ctx.arc(cx, cy, outerR, startAngle, endAngle);
          ctx.arc(cx, cy, innerR, endAngle, startAngle, true);
          ctx.closePath();
          ctx.fillStyle = colors[colorIdx];
          ctx.fill();
        }
      }
    }
  },

  animate: (canvas: HTMLCanvasElement, params: Record<string, number>) => {
    let phase = 0;
    let running = true;

    const loop = () => {
      if (!running) return;
      phase += 0.002;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.min(w, h) * 0.45;
      const rings = Math.floor(params.rings ?? 5);
      const segments = Math.floor(params.segments ?? 16);
      const contrast = params.contrast ?? 0.85;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#1a1a2e";
      ctx.fillRect(0, 0, w, h);

      const baseColors = [255, 60, 30, 200];

      for (let r = rings; r >= 1; r--) {
        const innerR = maxR * (r - 1) / rings;
        const outerR = maxR * r / rings;
        const reverse = r % 2 === 0;

        for (let s = 0; s < segments; s++) {
          const baseAngle = (s / segments) * Math.PI * 2 + phase * (reverse ? -1 : 1);
          const segmentAngle = Math.PI * 2 / segments;
          const subAngle = segmentAngle / 4;

          for (let c = 0; c < 4; c++) {
            const colorIdx = reverse ? (3 - c) : c;
            const val = baseColors[colorIdx];
            const wobble = Math.sin(phase * 10 + s * 0.3 + r * 0.5) * 8;
            const adjusted = Math.max(0, Math.min(255, val + wobble));
            const alpha = contrast;
            const color = `rgba(${adjusted}, ${adjusted}, ${adjusted + (colorIdx === 0 ? 10 : 0)}, ${alpha})`;

            const startAngle = baseAngle + subAngle * c;
            const endAngle = startAngle + subAngle;

            ctx.beginPath();
            ctx.arc(cx, cy, outerR, startAngle, endAngle);
            ctx.arc(cx, cy, innerR, endAngle, startAngle, true);
            ctx.closePath();
            ctx.fillStyle = color;
            ctx.fill();
          }
        }
      }

      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
    return () => { running = false; };
  },

  reveal: (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(w, h) * 0.45;

    ctx.strokeStyle = "rgba(245, 158, 11, 0.6)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);

    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * maxR * 0.1, cy + Math.sin(angle) * maxR * 0.1);
      ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    ctx.fillStyle = "#f59e0b";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("参考线显示：图案完全静止，没有旋转", cx, 30);
  },
};
