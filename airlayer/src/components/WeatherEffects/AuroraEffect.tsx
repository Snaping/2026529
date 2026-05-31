export function AuroraEffect() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, rgba(34, 211, 238, 0.3) 20%, rgba(168, 85, 247, 0.3) 40%, rgba(52, 211, 153, 0.2) 60%, transparent 100%)",
          backgroundSize: "200% 200%",
          animation: "auroraFlow 15s ease-in-out infinite",
          filter: "blur(30px)",
        }}
      />
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "linear-gradient(180deg, transparent 10%, rgba(168, 85, 247, 0.2) 30%, rgba(34, 211, 238, 0.3) 50%, rgba(52, 211, 153, 0.2) 70%, transparent 100%)",
          backgroundSize: "200% 200%",
          animation: "auroraFlow 12s ease-in-out infinite reverse",
          animationDelay: "2s",
          filter: "blur(40px)",
        }}
      />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            "linear-gradient(180deg, transparent 0%, rgba(236, 72, 153, 0.2) 25%, rgba(168, 85, 247, 0.3) 45%, rgba(34, 211, 238, 0.2) 65%, transparent 100%)",
          backgroundSize: "200% 200%",
          animation: "auroraFlow 18s ease-in-out infinite",
          animationDelay: "4s",
          filter: "blur(50px)",
        }}
      />
    </div>
  );
}
