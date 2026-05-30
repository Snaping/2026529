interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}

export const hermannGrid: IllusionRenderer = {
  render(canvas, params) {
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;

    const gridSize = Math.round(params.gridSize ?? 60);
    const gapWidth = Math.round(params.gapWidth ?? 14);

    ctx.fillStyle = "#c8c8c8";
    ctx.fillRect(0, 0, w, h);

    const cellTotal = gridSize + gapWidth;
    const cols = Math.floor(w / cellTotal);
    const rows = Math.floor(h / cellTotal);
    const totalW = cols * cellTotal;
    const totalH = rows * cellTotal;
    const offsetX = (w - totalW) / 2;
    const offsetY = (h - totalH) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = "#111";
        ctx.fillRect(
          offsetX + c * cellTotal + gapWidth / 2,
          offsetY + r * cellTotal + gapWidth / 2,
          gridSize,
          gridSize
        );
      }
    }

    ctx.fillStyle = "#666";
    ctx.font = `${Math.round(h * 0.025)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(
      "Look between the squares — do you see gray dots at the intersections?",
      w / 2,
      h - h * 0.03
    );
  },

  reveal(canvas) {
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;

    const gridSize = 60;
    const gapWidth = 14;
    const cellTotal = gridSize + gapWidth;
    const cols = Math.floor(w / cellTotal);
    const rows = Math.floor(h / cellTotal);
    const totalW = cols * cellTotal;
    const totalH = rows * cellTotal;
    const offsetX = (w - totalW) / 2;
    const offsetY = (h - totalH) / 2;

    ctx.fillStyle = "#c8c8c8";
    ctx.fillRect(0, 0, w, h);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = "#111";
        ctx.fillRect(
          offsetX + c * cellTotal + gapWidth / 2,
          offsetY + r * cellTotal + gapWidth / 2,
          gridSize,
          gridSize
        );
      }
    }

    const markerRadius = gapWidth * 0.35;
    for (let r = 0; r <= rows; r++) {
      for (let c = 0; c <= cols; c++) {
        const ix = offsetX + c * cellTotal;
        const iy = offsetY + r * cellTotal;
        ctx.beginPath();
        ctx.arc(ix, iy, markerRadius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,50,50,0.9)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    ctx.fillStyle = "#fff";
    ctx.font = `bold ${Math.round(h * 0.035)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(
      "No gray dots here!",
      w / 2,
      h - h * 0.05
    );
    ctx.fillStyle = "#aaa";
    ctx.font = `${Math.round(h * 0.025)}px sans-serif`;
    ctx.fillText(
      "The intersections are exactly the same gray as the corridors",
      w / 2,
      h - h * 0.02
    );
  },
};
