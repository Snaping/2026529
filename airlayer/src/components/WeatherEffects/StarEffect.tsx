interface StarEffectProps {
  count?: number;
}

export function StarEffect({ count = 50 }: StarEffectProps) {
  const stars = Array.from({ length: count }, (_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    size: `${1 + Math.random() * 2}px`,
    opacity: 0.3 + Math.random() * 0.7,
    delay: `${Math.random() * 3}s`,
    duration: `${2 + Math.random() * 3}s`,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
            animation: `pulse ${star.duration} ease-in-out infinite`,
            animationDelay: star.delay,
            boxShadow: `0 0 ${parseInt(star.size) * 3}px rgba(255, 255, 255, ${star.opacity * 0.5})`,
          }}
        />
      ))}
    </div>
  );
}
