interface CloudEffectProps {
  count?: number;
}

export function CloudEffect({ count = 5 }: CloudEffectProps) {
  const clouds = Array.from({ length: count }, (_, i) => {
    const width = 60 + Math.random() * 80;
    const height = 30 + Math.random() * 30;
    return {
      id: i,
      top: `${10 + Math.random() * 40}%`,
      left: `${Math.random() * 100}%`,
      width: `${width}px`,
      height: `${height}px`,
      widthValue: width,
      heightValue: height,
      opacity: 0.4 + Math.random() * 0.4,
      delay: `${Math.random() * 20}s`,
      duration: `${15 + Math.random() * 15}s`,
    };
  });

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {clouds.map((cloud) => (
        <div
          key={cloud.id}
          className="absolute rounded-full bg-white"
          style={{
            top: cloud.top,
            left: cloud.left,
            width: cloud.width,
            height: cloud.height,
            opacity: cloud.opacity,
            animation: `cloudDrift ${cloud.duration} linear infinite`,
            animationDelay: cloud.delay,
            boxShadow: `
              ${cloud.widthValue * 0.3}px ${cloud.heightValue * 0.1}px 0 -5px rgba(255,255,255,${cloud.opacity}),
              ${-cloud.widthValue * 0.3}px ${cloud.heightValue * 0.1}px 0 -5px rgba(255,255,255,${cloud.opacity}),
              0 ${-cloud.heightValue * 0.3}px 0 -5px rgba(255,255,255,${cloud.opacity})
            `,
            filter: "blur(8px)",
          }}
        />
      ))}
    </div>
  );
}
