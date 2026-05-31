interface RainEffectProps {
  count?: number;
}

export function RainEffect({ count = 30 }: RainEffectProps) {
  const raindrops = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    height: `${8 + Math.random() * 12}px`,
    delay: `${Math.random() * 2}s`,
    duration: `${0.5 + Math.random() * 0.5}s`,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {raindrops.map((drop) => (
        <div
          key={drop.id}
          className="absolute w-0.5 bg-gradient-to-b from-transparent to-blue-300"
          style={{
            left: drop.left,
            top: drop.top,
            height: drop.height,
            animation: `rainFall ${drop.duration} linear infinite`,
            animationDelay: drop.delay,
          }}
        />
      ))}
    </div>
  );
}
