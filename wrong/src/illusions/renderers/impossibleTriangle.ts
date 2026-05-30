export const impossibleTriangle = {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const size = Math.min(w, h) * 0.35;
    const thickness = (params.thickness ?? 25) * Math.min(w, h) / 500;
    const rotation = ((params.rotation ?? 0) * Math.PI) / 180;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#f5f5f0";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    const darkGray = "#2a2a2e";
    const midGray = "#55555a";
    const lightGray = "#8a8a90";
    const black = "#0a0a0a";

    const drawBeam = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number, fill: string, stroke?: string) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    };

    const hBeamLen = size;
    const diagBeamLen = size * 0.8;
    const t = thickness;

    const topCenter = { x: 0, y: -size * 0.55 };
    const leftBottom = { x: -size * 0.5, y: size * 0.35 };
    const rightBottom = { x: size * 0.5, y: size * 0.35 };

    // Bottom horizontal beam (top face)
    drawBeam(
      leftBottom.x - t, leftBottom.y,
      rightBottom.x + t, rightBottom.y,
      rightBottom.x + t, rightBottom.y + t,
      leftBottom.x - t, leftBottom.y + t,
      lightGray,
      black
    );

    // Left beam (inner face)
    const leftTop = {
      x: topCenter.x - diagBeamLen * 0.5 - t * 0.3,
      y: topCenter.y + diagBeamLen * 0.866 + t * 0.5
    };
    drawBeam(
      leftBottom.x, leftBottom.y,
      leftTop.x, leftTop.y,
      leftTop.x - t * 0.7, leftTop.y + t * 0.7,
      leftBottom.x - t, leftBottom.y + t,
      darkGray,
      black
    );

    // Right beam (outer face)
    const rightTop = {
      x: topCenter.x + diagBeamLen * 0.5 + t * 0.3,
      y: topCenter.y + diagBeamLen * 0.866 + t * 0.5
    };
    drawBeam(
      rightBottom.x, rightBottom.y,
      rightTop.x, rightTop.y,
      rightTop.x + t * 0.7, rightTop.y + t * 0.7,
      rightBottom.x + t, rightBottom.y + t,
      midGray,
      black
    );

    // Top center connection (creating the illusion)
    // Top-left connecting beam (inner face)
    const topLeftConn = {
      x: topCenter.x - diagBeamLen * 0.5 - t,
      y: topCenter.y + diagBeamLen * 0.866 - t
    };
    drawBeam(
      topCenter.x - t, topCenter.y,
      topLeftConn.x, topLeftConn.y,
      leftTop.x, leftTop.y,
      topCenter.x, topCenter.y + t * 0.2,
      darkGray,
      black
    );

    // Top-right connecting beam (outer face)
    const topRightConn = {
      x: topCenter.x + diagBeamLen * 0.5 + t,
      y: topCenter.y + diagBeamLen * 0.866 - t
    };
    drawBeam(
      topCenter.x, topCenter.y,
      topRightConn.x, topRightConn.y,
      rightTop.x, rightTop.y,
      topCenter.x + t, topCenter.y + t * 0.2,
      midGray,
      black
    );

    // Top peak (overlap to create impossible junction)
    drawBeam(
      topCenter.x - t, topCenter.y,
      topCenter.x + t, topCenter.y,
      topRightConn.x, topRightConn.y,
      topLeftConn.x, topLeftConn.y,
      lightGray,
      black
    );

    // Impossible intersection detail
    ctx.beginPath();
    ctx.moveTo(topCenter.x, topCenter.y);
    ctx.lineTo(topCenter.x, topCenter.y + t * 0.3);
    ctx.strokeStyle = black;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  },

  reveal: (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;

    ctx.save();
    ctx.fillStyle = "rgba(245, 158, 11, 0.95)";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("不可能的交点：三个角落无法同时连接", w / 2, 30);

    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 4]);

    const cx = w / 2;
    const cy = h / 2;
    const size = Math.min(w, h) * 0.35;

    // Highlight the three "problem" corners
    const corners = [
      { x: cx, y: cy - size * 0.55 },
      { x: cx - size * 0.5, y: cy + size * 0.35 },
      { x: cx + size * 0.5, y: cy + size * 0.35 },
    ];

    corners.forEach((c) => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 25, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.setLineDash([]);
    ctx.restore();
  },
};
