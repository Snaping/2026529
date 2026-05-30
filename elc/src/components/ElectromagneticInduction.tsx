import { useEffect, useRef, useState, useCallback } from 'react';

interface InductionState {
  magnetPosition: number;
  magnetVelocity: number;
  current: number;
  flux: number;
  fluxChange: number;
}

export default function ElectromagneticInduction() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const stateRef = useRef<InductionState>({
    magnetPosition: -100,
    magnetVelocity: 0,
    current: 0,
    flux: 0,
    fluxChange: 0,
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [displayState, setDisplayState] = useState<InductionState>(stateRef.current);
  const [animationMode, setAnimationMode] = useState<'auto' | 'manual'>('auto');
  const [magnetStrength, setMagnetStrength] = useState(1);
  const [coilTurns, setCoilTurns] = useState(5);

  const COIL_CENTER_X = 300;
  const COIL_CENTER_Y = 200;
  const COIL_RADIUS = 80;
  const MAGNET_WIDTH = 60;
  const MAGNET_HEIGHT = 120;

  const calculateFlux = useCallback((magnetX: number) => {
    const distance = Math.abs(magnetX - COIL_CENTER_X);
    const maxFlux = magnetStrength * coilTurns;
    const flux = maxFlux * Math.exp(-Math.pow(distance / 60, 2));
    return flux;
  }, [magnetStrength, coilTurns]);

  const drawCoil = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.save();
    ctx.strokeStyle = '#4A5568';
    ctx.lineWidth = 3;

    for (let i = 0; i < coilTurns; i++) {
      const offsetX = (i - (coilTurns - 1) / 2) * 15;
      ctx.beginPath();
      ctx.ellipse(
        COIL_CENTER_X + offsetX,
        COIL_CENTER_Y,
        COIL_RADIUS * 0.3,
        COIL_RADIUS,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }

    ctx.strokeStyle = '#2D3748';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(COIL_CENTER_X - 60, COIL_CENTER_Y + COIL_RADIUS);
    ctx.lineTo(COIL_CENTER_X - 60, COIL_CENTER_Y + COIL_RADIUS + 50);
    ctx.lineTo(COIL_CENTER_X + 60, COIL_CENTER_Y + COIL_RADIUS + 50);
    ctx.lineTo(COIL_CENTER_X + 60, COIL_CENTER_Y + COIL_RADIUS);
    ctx.stroke();

    ctx.fillStyle = '#E53E3E';
    ctx.fillRect(COIL_CENTER_X - 70, COIL_CENTER_Y + COIL_RADIUS + 40, 20, 20);
    ctx.fillStyle = '#2B6CB0';
    ctx.fillRect(COIL_CENTER_X + 50, COIL_CENTER_Y + COIL_RADIUS + 40, 20, 20);

    ctx.restore();
  }, [coilTurns]);

  const drawMagnet = useCallback((ctx: CanvasRenderingContext2D, x: number) => {
    ctx.save();

    const gradient = ctx.createLinearGradient(
      x - MAGNET_WIDTH / 2,
      COIL_CENTER_Y - MAGNET_HEIGHT / 2,
      x + MAGNET_WIDTH / 2,
      COIL_CENTER_Y - MAGNET_HEIGHT / 2
    );
    gradient.addColorStop(0, '#E53E3E');
    gradient.addColorStop(0.5, '#718096');
    gradient.addColorStop(1, '#2B6CB0');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(
      x - MAGNET_WIDTH / 2,
      COIL_CENTER_Y - MAGNET_HEIGHT / 2,
      MAGNET_WIDTH,
      MAGNET_HEIGHT,
      8
    );
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', x - 20, COIL_CENTER_Y);
    ctx.fillText('S', x + 20, COIL_CENTER_Y);

    ctx.strokeStyle = 'rgba(229, 62, 62, 0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const startX = x - MAGNET_WIDTH / 2;
      const endX = x - MAGNET_WIDTH / 2 - 30 - i * 15;
      const yOffset = (i - 2) * 20;
      ctx.beginPath();
      ctx.moveTo(startX, COIL_CENTER_Y + yOffset);
      ctx.quadraticCurveTo(
        (startX + endX) / 2,
        COIL_CENTER_Y + yOffset - 10,
        endX,
        COIL_CENTER_Y + yOffset
      );
      ctx.stroke();
    }

    ctx.restore();
  }, []);

  const drawCurrentIndicator = useCallback((ctx: CanvasRenderingContext2D, current: number) => {
    ctx.save();

    const ammeterX = COIL_CENTER_X;
    const ammeterY = COIL_CENTER_Y + COIL_RADIUS + 100;
    const ammeterRadius = 35;

    ctx.fillStyle = '#F7FAFC';
    ctx.beginPath();
    ctx.arc(ammeterX, ammeterY, ammeterRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2D3748';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#2D3748';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('A', ammeterX, ammeterY + 5);

    const angle = Math.PI + (current / 2) * Math.PI;
    const needleLength = ammeterRadius - 8;

    ctx.strokeStyle = '#E53E3E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ammeterX, ammeterY);
    ctx.lineTo(
      ammeterX + Math.cos(angle) * needleLength,
      ammeterY + Math.sin(angle) * needleLength
    );
    ctx.stroke();

    ctx.fillStyle = '#2D3748';
    ctx.beginPath();
    ctx.arc(ammeterX, ammeterY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = current >= 0 ? '#48BB78' : '#E53E3E';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${current >= 0 ? '→' : '←'} ${Math.abs(current).toFixed(2)}A`,
      ammeterX,
      ammeterY + ammeterRadius + 20
    );

    ctx.restore();
  }, []);

  const drawMagneticFieldLines = useCallback(
    (ctx: CanvasRenderingContext2D, magnetX: number, current: number) => {
      ctx.save();
      ctx.strokeStyle = current >= 0 ? 'rgba(72, 187, 120, 0.5)' : 'rgba(229, 62, 62, 0.5)';
      ctx.lineWidth = 2;

      const numLines = Math.min(Math.floor(Math.abs(current) * 10), 8);
      for (let i = 0; i < numLines; i++) {
        const yOffset = (i - numLines / 2) * 25;
        ctx.beginPath();
        ctx.ellipse(
          COIL_CENTER_X,
          COIL_CENTER_Y + yOffset,
          COIL_RADIUS + 20,
          15,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      ctx.restore();
    },
    []
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = stateRef.current;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#F7FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 30) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 30) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    drawMagneticFieldLines(ctx, state.magnetPosition, state.current);

    drawCoil(ctx);
    drawMagnet(ctx, state.magnetPosition);
    drawCurrentIndicator(ctx, state.current);

    ctx.fillStyle = '#2D3748';
    ctx.font = '14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`磁通量: ${state.flux.toFixed(2)} Wb`, 20, 30);
    ctx.fillText(`磁通量变化率: ${state.fluxChange.toFixed(2)} Wb/s`, 20, 55);
    ctx.fillText(`感应电流: ${state.current.toFixed(2)} A`, 20, 80);
  }, [drawCoil, drawMagnet, drawCurrentIndicator, drawMagneticFieldLines]);

  const animate = useCallback(() => {
    const state = stateRef.current;

    if (isPlaying && animationMode === 'auto') {
      state.magnetVelocity += (Math.random() - 0.5) * 0.5;
      state.magnetVelocity = Math.max(-4, Math.min(4, state.magnetVelocity));
      state.magnetPosition += state.magnetVelocity;

      if (state.magnetPosition < 50 || state.magnetPosition > 550) {
        state.magnetVelocity *= -0.8;
        state.magnetPosition = Math.max(50, Math.min(550, state.magnetPosition));
      }

      const newFlux = calculateFlux(state.magnetPosition);
      state.fluxChange = (newFlux - state.flux) * 10;
      state.flux = newFlux;
      state.current = -state.fluxChange * 0.1;
    }

    draw();
    setDisplayState({ ...state });

    if (isPlaying) {
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [isPlaying, animationMode, calculateFlux, draw]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (animationMode !== 'manual' || !isPlaying) return;

      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;

      const newFlux = calculateFlux(x);
      stateRef.current.fluxChange = (newFlux - stateRef.current.flux) * 10;
      stateRef.current.flux = newFlux;
      stateRef.current.current = -stateRef.current.fluxChange * 0.1;
      stateRef.current.magnetPosition = x;
      stateRef.current.magnetVelocity = 0;
    },
    [animationMode, isPlaying, calculateFlux]
  );

  useEffect(() => {
    if (isPlaying) {
      animationRef.current = requestAnimationFrame(animate);
    } else {
      draw();
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, animate, draw]);

  useEffect(() => {
    stateRef.current.flux = calculateFlux(stateRef.current.magnetPosition);
    draw();
  }, [calculateFlux, draw]);

  const reset = () => {
    stateRef.current = {
      magnetPosition: -100,
      magnetVelocity: 0,
      current: 0,
      flux: 0,
      fluxChange: 0,
    };
    setDisplayState({ ...stateRef.current });
    setIsPlaying(false);
    draw();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
        法拉第电磁感应演示
      </h2>

      <div className="flex justify-center mb-4">
        <canvas
          ref={canvasRef}
          width={600}
          height={400}
          className="border-2 border-gray-200 rounded-lg cursor-crosshair"
          onMouseMove={handleMouseMove}
        />
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              isPlaying
                ? 'bg-orange-500 hover:bg-orange-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isPlaying ? '暂停' : '开始'}
          </button>
          <button
            onClick={reset}
            className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors"
          >
            重置
          </button>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={() => setAnimationMode('auto')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              animationMode === 'auto'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            自动模式
          </button>
          <button
            onClick={() => setAnimationMode('manual')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              animationMode === 'manual'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            手动模式（拖动鼠标）
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              磁铁强度: {magnetStrength.toFixed(1)}x
            </label>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={magnetStrength}
              onChange={(e) => setMagnetStrength(parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              线圈匝数: {coilTurns} 匝
            </label>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={coilTurns}
              onChange={(e) => setCoilTurns(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-2">💡 法拉第电磁感应定律</h3>
          <p className="text-blue-700 text-sm">
            ε = -N · dΦ/dt
          </p>
          <p className="text-blue-600 text-xs mt-1">
            感应电动势的大小等于磁通量变化率乘以线圈匝数，负号表示感应电流的方向总是阻碍磁通量的变化（楞次定律）
          </p>
        </div>
      </div>
    </div>
  );
}