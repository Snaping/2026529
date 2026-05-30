export const duckRabbit = {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const size = (params.size ?? 220) * Math.min(w, h) / 500;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#f5f5f0";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2);

    ctx.strokeStyle = "#0a0a0a";
    ctx.fillStyle = "#0a0a0a";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Draw the classic duck-rabbit silhouette
    // The figure faces right as a duck (bill on the right), left as a rabbit (ears on the left)

    // Main body / head outline
    ctx.beginPath();
    // Start at bottom of head
    ctx.moveTo(-size * 0.1, size * 0.25);
    // Go up to back of head
    ctx.quadraticCurveTo(-size * 0.35, size * 0.1, -size * 0.3, -size * 0.15);
    // Go up to top of head
    ctx.quadraticCurveTo(-size * 0.25, -size * 0.3, -size * 0.05, -size * 0.35);
    // Go forward to eye area
    ctx.quadraticCurveTo(size * 0.1, -size * 0.38, size * 0.2, -size * 0.3);
    // Go to bill/ears (the ambiguous part)
    // Upper "ear" or "bill"
    ctx.quadraticCurveTo(size * 0.45, -size * 0.35, size * 0.55, -size * 0.2);
    ctx.quadraticCurveTo(size * 0.6, -size * 0.1, size * 0.5, -size * 0.05);
    // Lower "bill" or "ear"
    ctx.quadraticCurveTo(size * 0.6, size * 0.05, size * 0.45, size * 0.08);
    ctx.quadraticCurveTo(size * 0.3, size * 0.05, size * 0.2, 0);
    // Go down to mouth/nose area
    ctx.quadraticCurveTo(size * 0.12, size * 0.05, size * 0.05, size * 0.08);
    // Go back to chin
    ctx.quadraticCurveTo(-size * 0.05, size * 0.2, -size * 0.1, size * 0.25);
    ctx.closePath();
    ctx.stroke();

    // Eye
    ctx.beginPath();
    ctx.arc(size * 0.08, -size * 0.18, size * 0.03, 0, Math.PI * 2);
    ctx.fill();

    // Nostril / detail on the "bill"
    ctx.beginPath();
    ctx.arc(size * 0.42, -size * 0.12, size * 0.015, 0, Math.PI * 2);
    ctx.fill();

    // Line separating the two ears / bill halves
    ctx.beginPath();
    ctx.moveTo(size * 0.48, -size * 0.1);
    ctx.quadraticCurveTo(size * 0.38, -size * 0.02, size * 0.3, 0.02);
    ctx.stroke();

    ctx.restore();

    // Add hint text
    ctx.fillStyle = "#6b7280";
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("朝左看是兔子（耳朵在左），朝右看是鸭子（喙在右）", w / 2, h - 30);

    // Small arrow hints
    ctx.font = "bold 14px sans-serif";
    ctx.fillStyle = "#f59e0b";
    ctx.textAlign = "right";
    ctx.fillText("← 兔子", w * 0.2, h * 0.3);
    ctx.textAlign = "left";
    ctx.fillText("鸭子 →", w * 0.78, h * 0.3);
  },
};
