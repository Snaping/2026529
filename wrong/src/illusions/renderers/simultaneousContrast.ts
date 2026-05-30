interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}

export const simultaneousContrast: IllusionRenderer = {
  render(canvas, params) {
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;

    const squareSize = Math.round(params.squareSize ?? 70);
    const grayLevel = Math.round(params.grayLevel ?? 128);

    const halfW = w / 2;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, halfW, h);

    ctx.fillStyle = "#000000";
    ctx.fillRect(halfW, 0, halfW, h);

    const sqX1 = halfW / 2 - squareSize / 2;
    const sqX2 = halfW + halfW / 2 - squareSize / 2;
    const sqY = h / 2 - squareSize / 2;

    ctx.fillStyle = `rgb(${grayLevel},${grayLevel},${grayLevel})`;
    ctx.fillRect(sqX1, sqY, squareSize, squareSize);
    ctx.fillRect(sqX2, sqY, squareSize, squareSize);

    ctx.strokeStyle = "rgba(128,128,128,0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(sqX1, sqY, squareSize, squareSize);
    ctx.strokeRect(sqX2, sqY, squareSize, squareSize);

    ctx.fillStyle = "#666";
    ctx.font = `${Math.round(h * 0.025)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("White background", halfW / 2, h * 0.9);
    ctx.fillText("Black background", halfW + halfW / 2, h * 0.9);

    ctx.fillStyle = "#888";
    ctx.font = `${Math.round(h * 0.022)}px sans-serif`;
    ctx.fillText(
      "Both center squares are the SAME gray",
      w / 2,
      h * 0.96
    );
  },

  reveal(canvas) {
    const ctx = canvas.getContext("2d")!;
    const w = canvas.width;
    const h = canvas.height;

    const squareSize = 70;
    const grayLevel = 128;

    const halfW = w / 2;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, halfW, h);

    ctx.fillStyle = "#000000";
    ctx.fillRect(halfW, 0, halfW, h);

    const sqX1 = halfW / 2 - squareSize / 2;
    const sqX2 = halfW + halfW / 2 - squareSize / 2;
    const sqY = h / 2 - squareSize / 2;

    ctx.fillStyle = `rgb(${grayLevel},${grayLevel},${grayLevel})`;
    ctx.fillRect(sqX1, sqY, squareSize, squareSize);
    ctx.fillRect(sqX2, sqY, squareSize, squareSize);

    const bridgeThickness = squareSize * 0.35;

    ctx.fillStyle = `rgb(${grayLevel},${grayLevel},${grayLevel})`;
    ctx.fillRect(
      sqX1 + squareSize,
      sqY + squareSize / 2 - bridgeThickness / 2,
      sqX2 - sqX1 - squareSize,
      bridgeThickness
    );

    ctx.strokeStyle = "rgba(255,255,0,0.6)";
    ctx.lineWidth = 2;
    ctx.strokeRect(sqX1, sqY, squareSize, squareSize);
    ctx.strokeRect(sqX2, sqY, squareSize, squareSize);

    ctx.strokeStyle = "rgba(255,255,0,0.4)";
    ctx.beginPath();
    ctx.moveTo(sqX1 + squareSize, sqY + squareSize / 2);
    ctx.lineTo(sqX2, sqY + squareSize / 2);
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.font = `bold ${Math.round(h * 0.035)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(
      "Same gray — connected!",
      w / 2,
      h * 0.08
    );
  },
};
