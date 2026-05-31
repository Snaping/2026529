interface LightningEffectProps {
  count?: number;
}

export function LightningEffect({ count = 2 }: LightningEffectProps) {
  const lightnings = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${20 + Math.random() * 60}%`,
    delay: `${Math.random() * 8}s`,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {lightnings.map((lightning) => (
        <div
          key={lightning.id}
          className="absolute"
          style={{
            left: lightning.left,
            top: "10%",
            animation: `lightningFlash 6s ease-in-out infinite`,
            animationDelay: lightning.delay,
          }}
        >
          <svg
            width="40"
            height="200"
            viewBox="0 0 40 200"
            className="text-yellow-300"
          >
            <path
              d="M20 0 L25 40 L18 50 L30 90 L22 100 L35 150 L28 160 L40 200"
              stroke="currentColor"
              strokeWidth="3"
              fill="none"
              filter="drop-shadow(0 0 10px currentColor)"
            />
          </svg>
          <div className="absolute inset-0 bg-yellow-300 opacity-30 blur-xl" />
        </div>
      ))}
    </div>
  );
}
