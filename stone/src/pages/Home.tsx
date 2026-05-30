import { Link } from "react-router-dom";
import { Bone, Gem } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, type MouseEvent } from "react";

const particles = [
  { size: "w-1 h-1", left: "10%", delay: "0s", duration: "6s" },
  { size: "w-1.5 h-1.5", left: "25%", delay: "1s", duration: "8s" },
  { size: "w-1 h-1", left: "40%", delay: "2s", duration: "7s" },
  { size: "w-2 h-2", left: "55%", delay: "0.5s", duration: "9s" },
  { size: "w-1 h-1", left: "70%", delay: "3s", duration: "6s" },
  { size: "w-1.5 h-1.5", left: "85%", delay: "1.5s", duration: "8s" },
  { size: "w-1 h-1", left: "15%", delay: "4s", duration: "7s" },
  { size: "w-2 h-2", left: "60%", delay: "2.5s", duration: "9s" },
];

function TiltCard({
  to,
  children,
  className,
}: {
  to: string;
  children: React.ReactNode;
  className?: string;
}) {
  const [transform, setTransform] = useState("");

  function handleMouseMove(e: MouseEvent<HTMLAnchorElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTransform(
      `perspective(800px) rotateY(${x * 15}deg) rotateX(${-y * 15}deg) scale(1.03)`
    );
  }

  function handleMouseLeave() {
    setTransform("");
  }

  return (
    <Link
      to={to}
      className={cn(
        "block rounded-2xl p-8 transition-all duration-300 ease-out",
        "hover:shadow-2xl",
        className
      )}
      style={{
        transform: transform || undefined,
        transition: transform ? "transform 0.1s ease-out" : "transform 0.5s ease-out",
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </Link>
  );
}

export default function Home() {
  return (
    <div className="geology-bg grain-overlay relative min-h-screen overflow-hidden flex flex-col items-center justify-center">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((p, i) => (
          <div
            key={i}
            className={cn(
              "absolute rounded-full bg-amber-350/30 animate-float",
              p.size
            )}
            style={{
              left: p.left,
              bottom: "-5%",
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center px-6 py-20 w-full max-w-4xl">
        <h1 className="font-display text-6xl md:text-8xl font-bold text-gradient-amber mb-4 tracking-wide">
          地质演化
        </h1>
        <p className="text-earth-200 text-lg md:text-xl mb-16 tracking-widest">
          从尘土到永恒的石头故事
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
          <TiltCard
            to="/fossil"
            className="glass bg-gradient-to-br from-earth-800/80 to-earth-900/80 hover:shadow-amber-350/20 border border-amber-350/20"
          >
            <div className="flex flex-col items-center text-center gap-4">
              <div className="rounded-full bg-amber-350/10 p-4">
                <Bone className="w-10 h-10 text-amber-350" />
              </div>
              <h2 className="font-display text-3xl font-semibold text-gradient-amber">
                化石形成
              </h2>
              <p className="text-earth-200 text-sm leading-relaxed">
                从死亡到矿化的埋藏学过程
              </p>
            </div>
          </TiltCard>

          <TiltCard
            to="/jade"
            className="glass bg-gradient-to-br from-jade-900/80 to-jade-950/80 hover:shadow-jade-300/20 border border-jade-300/20"
          >
            <div className="flex flex-col items-center text-center gap-4">
              <div className="rounded-full bg-jade-300/10 p-4">
                <Gem className="w-10 h-10 text-jade-300" />
              </div>
              <h2 className="font-display text-3xl font-semibold text-gradient-jade">
                和田玉形成
              </h2>
              <p className="text-jade-100 text-sm leading-relaxed">
                从岩浆到美玉的地质演化
              </p>
            </div>
          </TiltCard>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0">
        <div className="strata-line h-8 bg-gradient-to-t from-earth-950/60 to-transparent" />
        <div className="h-px bg-gradient-to-r from-transparent via-amber-350/30 to-transparent" />
        <div className="h-4 bg-gradient-to-t from-earth-950/40 to-transparent" />
        <div className="h-px bg-gradient-to-r from-transparent via-jade-300/20 to-transparent" />
        <div className="h-2 bg-gradient-to-t from-earth-950/30 to-transparent" />
      </div>
    </div>
  );
}
