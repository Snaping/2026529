interface PlaneEffectProps {
  count?: number;
}

export function PlaneEffect({ count = 2 }: PlaneEffectProps) {
  const planes = Array.from({ length: count }, (_, i) => ({
    id: i,
    top: `${20 + Math.random() * 50}%`,
    delay: `${Math.random() * 15}s`,
    duration: `${12 + Math.random() * 8}s`,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {planes.map((plane) => (
        <div
          key={plane.id}
          className="absolute"
          style={{
            top: plane.top,
            left: "-50px",
            animation: `planeFly ${plane.duration} linear infinite`,
            animationDelay: plane.delay,
          }}
        >
          <div className="relative">
            <svg width="40" height="30" viewBox="0 0 40 30" className="text-white">
              <path
                d="M20 15 L0 25 L5 15 L0 5 L20 15 L35 5 L40 15 L35 25 L20 15"
                fill="currentColor"
                opacity="0.8"
              />
            </svg>
            <div className="absolute top-1/2 -right-10 w-10 h-1 bg-gradient-to-r from-white to-transparent opacity-60" />
          </div>
        </div>
      ))}
    </div>
  );
}
