import { useEffect, useRef } from "react";
import { ArrowDown, Sparkles } from "lucide-react";

export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const w = canvas.width = canvas.offsetWidth * window.devicePixelRatio;
    const h = canvas.height = canvas.offsetHeight * window.devicePixelRatio;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const displayW = canvas.offsetWidth;
    const displayH = canvas.offsetHeight;

    type Particle = {
      x: number; y: number; vx: number; vy: number; size: number; type: 'ring' | 'square' | 'dot';
      rotation: number; rotSpeed: number; color: string; alpha: number;
    };

    const particles: Particle[] = [];
    const particleCount = 50;

    const colors = ["#f59e0b", "#fbbf24", "#9ca3af", "#6b7280", "#7c3aed"];
    const types: ('ring' | 'square' | 'dot')[] = ['ring', 'square', 'dot'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * displayW,
        y: Math.random() * displayH,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.2,
        size: Math.random() * 30 + 15,
        type: types[Math.floor(Math.random() * types.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.01,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.15 + 0.05,
      });
    }

    let running = true;

    const animate = () => {
      if (!running) return;
      const gradient = ctx.createLinearGradient(0, 0, displayW, displayH);
      gradient.addColorStop(0, "#0a0a0f");
      gradient.addColorStop(0.5, "#1a1a2e");
      gradient.addColorStop(1, "#0f0f1a");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, displayW, displayH);

      // Vignette
      const vignette = ctx.createRadialGradient(
        displayW / 2, displayH / 2, 0,
        displayW / 2, displayH / 2, Math.max(displayW, displayH) * 0.7
      );
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(0,0,0,0.4)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, displayW, displayH);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        if (p.x < -50) p.x = displayW + 50;
        if (p.x > displayW + 50) p.x = -50;
        if (p.y < -50) p.y = displayH + 50;
        if (p.y > displayH + 50) p.y = -50;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha;
        ctx.strokeStyle = p.color;
        ctx.fillStyle = p.color;
        ctx.lineWidth = 2;

        if (p.type === 'ring') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 1.5);
          ctx.stroke();
        } else if (p.type === 'square') {
          const s = p.size * 0.6;
          ctx.strokeRect(-s/2, -s/2, s, s);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);

    return () => { running = false; };
  }, []);

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ width: "100%", height: "100%" }}
      />

      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-gray-300 mb-8 animate-fade-in">
          <Sparkles size={16} className="text-amber-400" />
          <span>探索16个震撼的视错觉现象</span>
        </div>

        <h1
          className="text-5xl md:text-7xl font-bold text-white mb-6 animate-fade-in-up"
          style={{
            fontFamily: "'Playfair Display', serif",
            animationDelay: "0.1s",
            opacity: 0,
            animationFillMode: "forwards",
          }}
        >
          眼见不一定为实
          <br />
          <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 bg-clip-text text-transparent">
            你的大脑在欺骗你
          </span>
        </h1>

        <p
          className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in-up"
          style={{
            animationDelay: "0.3s",
            opacity: 0,
            animationFillMode: "forwards",
          }}
        >
          从旋转蛇到不可能三角，从棋盘阴影到鲁宾花瓶——
          让我们一起穿越人类感知的迷宫，探索视觉与认知的奇妙边界。
        </p>

        <div
          className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up"
          style={{
            animationDelay: "0.5s",
            opacity: 0,
            animationFillMode: "forwards",
          }}
        >
          <a
            href="#categories"
            className="group px-8 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-gray-900 font-semibold text-lg shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-105 transition-all duration-300 flex items-center gap-2"
          >
            开始探索
            <ArrowDown size={20} className="group-hover:translate-y-1 transition-transform" />
          </a>
          <a
            href="/gallery"
            className="px-8 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-semibold text-lg hover:bg-white/10 hover:border-white/20 transition-all duration-300"
          >
            浏览全部错觉
          </a>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
        <ArrowDown size={24} className="text-amber-400/60" />
      </div>
    </section>
  );
}
