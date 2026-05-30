import MandelbrotCanvas from "@/components/MandelbrotCanvas";
import InfoPanel from "@/components/InfoPanel";
import ControlPanel from "@/components/ControlPanel";

export default function Home() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0a0a0f]">
      <div className="absolute inset-0 pointer-events-none opacity-30">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            backgroundSize: "200px 200px",
          }}
        />
      </div>

      <MandelbrotCanvas />

      <InfoPanel />

      <ControlPanel />

      <div className="absolute bottom-4 left-4 z-10">
        <div className="text-white/30 text-xs font-mono select-none">
          <div>Mandelbrot Set Explorer</div>
          <div className="text-white/20">Built with React + Canvas</div>
        </div>
      </div>
    </div>
  );
}
