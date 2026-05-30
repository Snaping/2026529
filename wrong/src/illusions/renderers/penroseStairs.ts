export const penroseStairs = {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const totalSize = (params.size ?? 170) * Math.min(w, h) / 500;
    const stepsPerSide = Math.floor(params.steps ?? 4);

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#f5f5f0";
    ctx.fillRect(0, 0, w, h);

    const darkGray = "#2a2a2e";
    const midGray = "#5a5a60";
    const lightGray = "#9a9aa0";
    const black = "#0a0a0a";
    const stepHeight = totalSize / (stepsPerSide * 4 + 2);
    const stepWidth = totalSize / (stepsPerSide * 2 + 2);

    const drawStepFace = (
      x1: number, y1: number, x2: number, y2: number,
      x3: number, y3: number, x4: number, y4: number,
      fill: string
    ) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = black;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    // Draw in isometric-like projection
    // Starting at bottom-left, going clockwise
    const startX = cx - totalSize * 0.45;
    const startY = cy + totalSize * 0.25;

    // Bottom side: going right
    for (let s = 0; s < stepsPerSide; s++) {
      const x = startX + s * stepWidth;
      const y = startY - s * stepHeight;

      // Top face (riser)
      drawStepFace(
        x, y,
        x + stepWidth, y - stepHeight,
        x + stepWidth, y - stepHeight + stepHeight * 0.4,
        x, y + stepHeight * 0.4,
        lightGray
      );

      // Vertical face (going down-right)
      drawStepFace(
        x, y + stepHeight * 0.4,
        x + stepWidth, y - stepHeight + stepHeight * 0.4,
        x + stepWidth, y + stepHeight * 0.4,
        x, y + stepHeight * 0.8,
        midGray
      );
    }

    // Right side: going up-right
    const rightStartX = startX + stepsPerSide * stepWidth;
    const rightStartY = startY - stepsPerSide * stepHeight;
    for (let s = 0; s < stepsPerSide; s++) {
      const dx = s * stepWidth * 0.3;
      const dy = -s * stepHeight * 0.85;
      const x = rightStartX + dx;
      const y = rightStartY + dy;

      // Top face
      drawStepFace(
        x, y,
        x + stepWidth * 0.3, y - stepHeight * 0.85,
        x + stepWidth * 0.3, y - stepHeight * 0.85 + stepHeight * 0.3,
        x, y + stepHeight * 0.3,
        lightGray
      );

      // Side face
      drawStepFace(
        x, y + stepHeight * 0.3,
        x + stepWidth * 0.3, y - stepHeight * 0.85 + stepHeight * 0.3,
        x + stepWidth * 0.3, y + stepHeight * 0.3,
        x, y + stepHeight * 0.6,
        darkGray
      );
    }

    // Top side: going left
    const topStartX = rightStartX + stepsPerSide * stepWidth * 0.3;
    const topStartY = rightStartY - stepsPerSide * stepHeight * 0.85;
    for (let s = 0; s < stepsPerSide; s++) {
      const x = topStartX - s * stepWidth;
      const y = topStartY - s * stepHeight * 0.15;

      // Top face
      drawStepFace(
        x, y,
        x - stepWidth, y - stepHeight * 0.15,
        x - stepWidth, y - stepHeight * 0.15 + stepHeight * 0.4,
        x, y + stepHeight * 0.4,
        lightGray
      );

      // Front face
      drawStepFace(
        x, y + stepHeight * 0.4,
        x - stepWidth, y - stepHeight * 0.15 + stepHeight * 0.4,
        x - stepWidth, y + stepHeight * 0.4,
        x, y + stepHeight * 0.8,
        midGray
      );
    }

    // Left side: going down-left
    const leftStartX = topStartX - stepsPerSide * stepWidth;
    const leftStartY = topStartY - stepsPerSide * stepHeight * 0.15;
    for (let s = 0; s < stepsPerSide; s++) {
      const dx = -s * stepWidth * 0.3;
      const dy = s * stepHeight * 0.85;
      const x = leftStartX + dx;
      const y = leftStartY + dy;

      // Top face
      drawStepFace(
        x, y,
        x - stepWidth * 0.3, y - stepHeight * 0.15,
        x - stepWidth * 0.3, y - stepHeight * 0.15 + stepHeight * 0.4,
        x, y + stepHeight * 0.4,
        lightGray
      );

      // Side face
      drawStepFace(
        x, y + stepHeight * 0.4,
        x - stepWidth * 0.3, y - stepHeight * 0.15 + stepHeight * 0.4,
        x - stepWidth * 0.3, y + stepHeight * 0.4,
        x, y + stepHeight * 0.8,
        darkGray
      );
    }

    // Close the impossible connection at start
    drawStepFace(
      startX, startY + stepHeight * 0.4,
      leftStartX, leftStartY + stepHeight * 0.4,
      leftStartX, startY + stepHeight * 0.8,
      startX, startY + stepHeight * 0.8,
      darkGray
    );

    // Add subtle shadow
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.ellipse(cx, cy + totalSize * 0.5, totalSize * 0.5, totalSize * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  },

  reveal: (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;

    ctx.save();

    ctx.fillStyle = "rgba(245, 158, 11, 0.95)";
    ctx.font = "bold 15px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("追踪这条路径：每一步都在「上升」，却回到了起点", w / 2, 25);

    // Draw a path that goes around the stairs
    const cx = w / 2;
    const cy = h / 2;
    const totalSize = Math.min(w, h) * 0.35;
    const stepsPerSide = 4;
    const stepHeight = totalSize / (stepsPerSide * 4 + 2);
    const stepWidth = totalSize / (stepsPerSide * 2 + 2);
    const startX = cx - totalSize * 0.45;
    const startY = cy + totalSize * 0.25;

    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    // Bottom side
    for (let s = 0; s <= stepsPerSide; s++) {
      const x = startX + s * stepWidth;
      const y = startY - s * stepHeight;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    // Right side
    for (let s = 1; s <= stepsPerSide; s++) {
      const x = startX + stepsPerSide * stepWidth + s * stepWidth * 0.3;
      const y = startY - stepsPerSide * stepHeight - s * stepHeight * 0.85;
      ctx.lineTo(x, y);
    }
    // Top side
    for (let s = 1; s <= stepsPerSide; s++) {
      const x = startX + stepsPerSide * stepWidth + stepsPerSide * stepWidth * 0.3 - s * stepWidth;
      const y = startY - stepsPerSide * stepHeight - stepsPerSide * stepHeight * 0.85 - s * stepHeight * 0.15;
      ctx.lineTo(x, y);
    }
    // Left side back to start
    for (let s = 1; s <= stepsPerSide; s++) {
      const x = startX + stepsPerSide * stepWidth * 0.3 - s * stepWidth * 0.3;
      const y = startY - stepsPerSide * stepHeight * 0.85 + s * stepHeight * 0.85;
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Draw arrow at start
    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("↑", startX - 15, startY + 5);

    ctx.restore();
  },
};
