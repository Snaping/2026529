interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}

export const checkerShadow: IllusionRenderer = {
  render(canvas, params) {
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;

    const shadowIntensity = params.shadowIntensity ?? 0.5;
    const gridSize = Math.round(params.gridSize ?? 45);

    const cols = 8;
    const rows = 8;
    const cellW = (w * 0.7) / cols;
    const cellH = (h * 0.7) / rows;
    const offsetX = w * 0.15;
    const offsetY = h * 0.15;

    const lightSquare = 200;
    const darkSquare = 90;
    const shadowMul = 1 - shadowIntensity;

    const targetGray = Math.round(darkSquare + (lightSquare - darkSquare) * 0.5);

    const squareA = { col: 1, row: 1, label: "A" };
    const squareB = { col: 4, row: 4, label: "B" };

    ctx.fillStyle = "#444";
    ctx.fillRect(0, 0, w, h);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isLight = (r + c) % 2 === 0;
        let color: number;

        const cx = offsetX + (c + 0.5) * cellW;
        const cy = offsetY + (r + 0.5) * cellH;

        const cylCenterX = offsetX + cols * cellW * 0.55;
        const cylCenterY = offsetY + rows * cellH * 0.5;
        const shadowRadiusX = cols * cellW * 0.35;
        const shadowRadiusY = rows * cellH * 0.4;

        const dx = (cx - cylCenterX) / shadowRadiusX;
        const dy = (cy - cylCenterY) / shadowRadiusY;
        const inShadow = dx * dx + dy * dy < 1;

        if (c === squareA.col && r === squareA.row) {
          color = targetGray;
        } else if (c === squareB.col && r === squareB.row) {
          color = targetGray;
        } else if (isLight && !inShadow) {
          color = lightSquare;
        } else if (isLight && inShadow) {
          color = Math.round(lightSquare * shadowMul);
        } else if (!isLight && !inShadow) {
          color = darkSquare;
        } else {
          color = Math.round(darkSquare * shadowMul);
        }

        ctx.fillStyle = `rgb(${color},${color},${color})`;
        ctx.fillRect(
          offsetX + c * cellW,
          offsetY + r * cellH,
          cellW,
          cellH
        );
      }
    }

    const cylX = offsetX + cols * cellW * 0.55;
    const cylBaseY = offsetY + rows * cellH * 0.8;
    const cylTopY = offsetY + rows * cellH * 0.15;
    const cylW = cols * cellW * 0.15;

    const cylGrad = ctx.createLinearGradient(
      cylX - cylW / 2,
      0,
      cylX + cylW / 2,
      0
    );
    cylGrad.addColorStop(0, "#1a5c1a");
    cylGrad.addColorStop(0.3, "#2d8c2d");
    cylGrad.addColorStop(0.6, "#3aad3a");
    cylGrad.addColorStop(1, "#1a5c1a");

    ctx.fillStyle = cylGrad;
    ctx.beginPath();
    ctx.ellipse(cylX, cylTopY, cylW / 2, cylW / 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cylGrad;
    ctx.fillRect(cylX - cylW / 2, cylTopY, cylW, cylBaseY - cylTopY);

    ctx.fillStyle = "#2d8c2d";
    ctx.beginPath();
    ctx.ellipse(cylX, cylBaseY, cylW / 2, cylW / 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = `bold ${Math.round(cellW * 0.5)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      "A",
      offsetX + (squareA.col + 0.5) * cellW,
      offsetY + (squareA.row + 0.5) * cellH
    );
    ctx.fillText(
      "B",
      offsetX + (squareB.col + 0.5) * cellW,
      offsetY + (squareB.row + 0.5) * cellH
    );
  },

  reveal(canvas) {
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;

    const cols = 8;
    const rows = 8;
    const cellW = (w * 0.7) / cols;
    const cellH = (h * 0.7) / rows;
    const offsetX = w * 0.15;
    const offsetY = h * 0.15;

    const squareA = { col: 1, row: 1 };
    const squareB = { col: 4, row: 4 };

    const targetGray = Math.round(90 + (200 - 90) * 0.5);

    const ax = offsetX + (squareA.col + 0.5) * cellW;
    const ay = offsetY + (squareA.row + 0.5) * cellH;
    const bx = offsetX + (squareB.col + 0.5) * cellW;
    const by = offsetY + (squareB.row + 0.5) * cellH;

    const stripWidth = Math.min(cellW, cellH) * 0.5;

    ctx.strokeStyle = `rgb(${targetGray},${targetGray},${targetGray})`;
    ctx.lineWidth = stripWidth;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#fff";
    ctx.font = `bold ${Math.round(cellW * 0.3)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(
      "A and B are the SAME gray!",
      (ax + bx) / 2,
      Math.min(ay, by) - stripWidth / 2 - 4
    );
  },
};
