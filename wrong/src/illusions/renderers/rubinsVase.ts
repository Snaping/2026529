export const rubinsVase = {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const size = (params.size ?? 220) * Math.min(w, h) / 500;

    ctx.clearRect(0, 0, w, h);

    // Background split - half dark half light
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, "#0a0a0f");
    gradient.addColorStop(0.5, "#0a0a0f");
    gradient.addColorStop(0.5, "#f5f5f0");
    gradient.addColorStop(1, "#f5f5f0");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2);

    // Draw the vase as white silhouette
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();

    // Right half of vase
    const halfWidth = size * 0.35;
    ctx.moveTo(0, -size * 0.48);
    ctx.quadraticCurveTo(halfWidth * 0.3, -size * 0.48, halfWidth * 0.5, -size * 0.42);
    ctx.quadraticCurveTo(halfWidth * 0.7, -size * 0.35, halfWidth * 0.5, -size * 0.25);
    ctx.quadraticCurveTo(halfWidth * 0.9, -size * 0.15, halfWidth, 0);
    ctx.quadraticCurveTo(halfWidth * 1.05, size * 0.15, halfWidth * 0.95, size * 0.28);
    ctx.quadraticCurveTo(halfWidth * 0.85, size * 0.4, halfWidth * 0.6, size * 0.45);
    ctx.lineTo(0, size * 0.45);

    // Left half of vase
    ctx.lineTo(0, -size * 0.48);
    ctx.closePath();
    ctx.fill();

    // Mirror for left side
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.48);
    ctx.quadraticCurveTo(-halfWidth * 0.3, -size * 0.48, -halfWidth * 0.5, -size * 0.42);
    ctx.quadraticCurveTo(-halfWidth * 0.7, -size * 0.35, -halfWidth * 0.5, -size * 0.25);
    ctx.quadraticCurveTo(-halfWidth * 0.9, -size * 0.15, -halfWidth, 0);
    ctx.quadraticCurveTo(-halfWidth * 1.05, size * 0.15, -halfWidth * 0.95, size * 0.28);
    ctx.quadraticCurveTo(-halfWidth * 0.85, size * 0.4, -halfWidth * 0.6, size * 0.45);
    ctx.lineTo(0, size * 0.45);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    // Draw the two faces (black areas) using the negative space
    // Right face profile (in the negative space)
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.moveTo(halfWidth, size * 0.48);
    ctx.lineTo(w, size * 0.48);
    ctx.lineTo(w, -size * 0.48);
    ctx.lineTo(halfWidth, -size * 0.48);
    // Cut out the face contour
    ctx.moveTo(halfWidth, size * 0.45);
    ctx.quadraticCurveTo(halfWidth * 0.9, size * 0.35, halfWidth * 0.95, size * 0.25);
    ctx.quadraticCurveTo(halfWidth * 1.02, size * 0.1, halfWidth, 0);
    ctx.quadraticCurveTo(halfWidth * 0.9, -size * 0.15, halfWidth * 0.5, -size * 0.25);
    ctx.quadraticCurveTo(halfWidth * 0.7, -size * 0.35, halfWidth * 0.5, -size * 0.42);
    ctx.quadraticCurveTo(halfWidth * 0.3, -size * 0.48, halfWidth, -size * 0.48);
    ctx.closePath();
    ctx.fill();

    // Left face profile
    ctx.beginPath();
    ctx.moveTo(-halfWidth, size * 0.48);
    ctx.lineTo(-w, size * 0.48);
    ctx.lineTo(-w, -size * 0.48);
    ctx.lineTo(-halfWidth, -size * 0.48);
    ctx.moveTo(-halfWidth, size * 0.45);
    ctx.quadraticCurveTo(-halfWidth * 0.9, size * 0.35, -halfWidth * 0.95, size * 0.25);
    ctx.quadraticCurveTo(-halfWidth * 1.02, size * 0.1, -halfWidth, 0);
    ctx.quadraticCurveTo(-halfWidth * 0.9, -size * 0.15, -halfWidth * 0.5, -size * 0.25);
    ctx.quadraticCurveTo(-halfWidth * 0.7, -size * 0.35, -halfWidth * 0.5, -size * 0.42);
    ctx.quadraticCurveTo(-halfWidth * 0.3, -size * 0.48, -halfWidth, -size * 0.48);
    ctx.closePath();
    ctx.fill();

    // Add simple face details
    ctx.fillStyle = "#ffffff";
    // Right face
    ctx.beginPath();
    ctx.arc(halfWidth + size * 0.18, -size * 0.1, size * 0.03, 0, Math.PI * 2);
    ctx.fill();
    // Left face
    ctx.beginPath();
    ctx.arc(-halfWidth - size * 0.18, -size * 0.1, size * 0.03, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Add hint text
    ctx.fillStyle = "#9ca3af";
    ctx.font = "13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("你看到的是白色的花瓶，还是两个相对的黑色侧脸？", w / 2, h - 25);
  },
};
