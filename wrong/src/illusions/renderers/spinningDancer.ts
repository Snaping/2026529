export const spinningDancer = {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, w, h);
  },

  animate: (canvas: HTMLCanvasElement, params: Record<string, number>) => {
    let angle = 0;
    let running = true;
    const speed = (params.speed ?? 1.2) * 0.03;

    const drawDancer = (ctx: CanvasRenderingContext2D, cx: number, cy: number, angle: number) => {
      const scale = Math.min(canvas.width, canvas.height) * 0.004;
      const cosA = Math.cos(angle);
      const depthFactor = (v: number) => cosA * v * scale;

      ctx.save();
      ctx.translate(cx, cy);

      ctx.fillStyle = "#000000";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;

      const headR = 22 * scale;
      ctx.beginPath();
      ctx.ellipse(depthFactor(50), -110 * scale, headR, headR * 0.95, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(depthFactor(40), -88 * scale);
      ctx.quadraticCurveTo(depthFactor(65), -50 * scale, depthFactor(30), -10 * scale);
      ctx.quadraticCurveTo(depthFactor(0), 30 * scale, depthFactor(-40), 60 * scale);
      ctx.quadraticCurveTo(depthFactor(-30), 30 * scale, depthFactor(-10), -10 * scale);
      ctx.quadraticCurveTo(depthFactor(20), -50 * scale, depthFactor(40), -88 * scale);
      ctx.closePath();
      ctx.fill();

      const armSwing = Math.sin(angle) * 20;
      ctx.beginPath();
      ctx.moveTo(depthFactor(25), -30 * scale);
      ctx.quadraticCurveTo(
        depthFactor(80) + armSwing * scale,
        -5 * scale,
        depthFactor(100) + armSwing * scale,
        25 * scale
      );
      ctx.lineWidth = 8 * scale;
      ctx.stroke();
      ctx.lineWidth = 2;

      const legSwing = Math.sin(angle) * 35;
      ctx.beginPath();
      ctx.moveTo(depthFactor(0), 60 * scale);
      ctx.quadraticCurveTo(
        depthFactor(30) - legSwing * scale,
        100 * scale,
        depthFactor(60) - legSwing * scale,
        140 * scale
      );
      ctx.lineTo(depthFactor(120) - legSwing * scale, 150 * scale);
      ctx.lineWidth = 10 * scale;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(depthFactor(-10), 60 * scale);
      ctx.quadraticCurveTo(
        depthFactor(-50) + legSwing * scale,
        100 * scale,
        depthFactor(-80) + legSwing * scale,
        145 * scale
      );
      ctx.lineWidth = 10 * scale;
      ctx.stroke();

      const hairDir = cosA > 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(depthFactor(55), -105 * scale);
      ctx.quadraticCurveTo(
        depthFactor(80 + hairDir * 20),
        -80 * scale,
        depthFactor(70 + hairDir * 15),
        -60 * scale
      );
      ctx.lineTo(depthFactor(55), -75 * scale);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const loop = () => {
      if (!running) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#1a1a2e";
      ctx.fillRect(0, 0, w, h);

      const gradient = ctx.createRadialGradient(w/2, h/2 + 120, 0, w/2, h/2 + 120, 200);
      gradient.addColorStop(0, "rgba(0,0,0,0.3)");
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(w/2, h/2 + 140, 200, 30, 0, 0, Math.PI * 2);
      ctx.fill();

      drawDancer(ctx, w / 2, h / 2, angle);

      angle += speed;
      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);
    return () => { running = false; };
  },
};
