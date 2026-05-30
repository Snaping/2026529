interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  h /= 360;
  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

export const colorAssimilation: IllusionRenderer = {
  render(canvas, params) {
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;

    const stripeWidth = Math.round(params.stripeWidth ?? 5);
    const baseHue = params.baseHue ?? 0;

    ctx.fillStyle = "#222";
    ctx.fillRect(0, 0, w, h);

    const [baseR, baseG, baseB] = hslToRgb(baseHue, 0.7, 0.55);
    const baseColor = `rgb(${baseR},${baseG},${baseB})`;

    const barHeight = h * 0.18;
    const barWidth = w * 0.7;
    const barOffsetX = w * 0.15;
    const topBarY = h * 0.25;
    const bottomBarY = h * 0.57;

    ctx.fillStyle = baseColor;
    ctx.fillRect(barOffsetX, topBarY, barWidth, barHeight);
    ctx.fillRect(barOffsetX, bottomBarY, barWidth, barHeight);

    const stripeColor1 = "rgba(30,80,220,0.85)";
    const stripeColor2 = "rgba(220,200,30,0.85)";

    ctx.save();
    ctx.beginPath();
    ctx.rect(barOffsetX, topBarY, barWidth, barHeight);
    ctx.clip();
    for (let x = barOffsetX; x < barOffsetX + barWidth; x += stripeWidth * 2) {
      ctx.fillStyle = stripeColor1;
      ctx.fillRect(x, topBarY, stripeWidth, barHeight);
    }
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(barOffsetX, bottomBarY, barWidth, barHeight);
    ctx.clip();
    for (let x = barOffsetX; x < barOffsetX + barWidth; x += stripeWidth * 2) {
      ctx.fillStyle = stripeColor2;
      ctx.fillRect(x, bottomBarY, stripeWidth, barHeight);
    }
    ctx.restore();

    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(barOffsetX, topBarY, barWidth, barHeight);
    ctx.strokeRect(barOffsetX, bottomBarY, barWidth, barHeight);

    ctx.fillStyle = "#ccc";
    ctx.font = `${Math.round(h * 0.03)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("Blue stripes", w / 2, topBarY - h * 0.03);
    ctx.fillText("Yellow stripes", w / 2, bottomBarY - h * 0.03);
    ctx.fillStyle = "#888";
    ctx.font = `${Math.round(h * 0.025)}px sans-serif`;
    ctx.fillText("Both base bars are the SAME color", w / 2, bottomBarY + barHeight + h * 0.05);
  },

  reveal(canvas) {
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;

    const barHeight = h * 0.18;
    const barWidth = w * 0.7;
    const barOffsetX = w * 0.15;
    const topBarY = h * 0.25;
    const bottomBarY = h * 0.57;

    ctx.fillStyle = "#222";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#888";
    ctx.fillRect(barOffsetX, topBarY, barWidth, barHeight);
    ctx.fillRect(barOffsetX, bottomBarY, barWidth, barHeight);

    const bridgeWidth = barHeight * 0.5;
    ctx.fillStyle = "#888";
    ctx.fillRect(
      barOffsetX + barWidth * 0.45,
      topBarY + barHeight,
      barWidth * 0.1,
      bottomBarY - topBarY - barHeight
    );

    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2;
    ctx.strokeRect(barOffsetX, topBarY, barWidth, barHeight);
    ctx.strokeRect(barOffsetX, bottomBarY, barWidth, barHeight);

    ctx.fillStyle = "#fff";
    ctx.font = `bold ${Math.round(h * 0.035)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(
      "Stripes removed — both bars are identical!",
      w / 2,
      bottomBarY + barHeight + h * 0.06
    );
  },
};
