interface MeteorEffectProps {
  count?: number;
}

export function MeteorEffect({ count = 3 }: MeteorEffectProps) {
  const meteors = Array.from({ length: count }, (_, i) => ({
    id: i,
    top: `${Math.random() * 30}%`,
    left: `${50 + Math.random() * 40}%`,
    delay: `${Math.random() * 5}s`,
    duration: `${2 + Math.random() * 2}s`,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {meteors.map((meteor) => (
        <div
          key={meteor.id}
          className="absolute"
          style={{
            top: meteor.top,
            left: meteor.left,
            animation: `meteorFall ${meteor.duration} linear infinite`,
            animationDelay: meteor.delay,
          }}
        >
          <div className="relative">
            <div className="w-2 h-2 bg-white rounded-full shadow-lg shadow-yellow-400" />
            <div className="absolute top-0 -left-20 w-20 h-1 bg-gradient-to-l from-yellow-400 via-white to-transparent transform -rotate-45" />
          </div>
        </div>
      ))}
    </div>
  );
}
