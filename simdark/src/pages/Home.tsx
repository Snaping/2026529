import SimulationCanvas from '../components/SimulationCanvas';
import ControlPanel from '../components/ControlPanel';
import TheoryPanel from '../components/TheoryPanel';
import DataDashboard from '../components/DataDashboard';
import DensityProfileChart from '../components/DensityProfileChart';

export default function Home() {
  return (
    <div className="relative w-full h-full overflow-hidden">
      <SimulationCanvas />
      <ControlPanel />
      <TheoryPanel />
      <DataDashboard />
      <DensityProfileChart />

      <div
        className="fixed top-4 left-1/2 -translate-x-1/2 z-10 px-6 py-2 rounded-full pointer-events-none"
        style={{
          background: 'rgba(6, 10, 20, 0.7)',
          backdropFilter: 'blur(8px)',
          border: '1px solid var(--color-border)',
        }}
      >
        <h1
          className="text-sm tracking-[0.25em] font-semibold"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--color-cyan)' }}
        >
          DARK MATTER HALO
        </h1>
        <p
          className="text-[10px] text-center tracking-widest mt-0.5"
          style={{ color: 'var(--color-text-dim)', fontFamily: 'var(--font-display)' }}
        >
          N-BODY SIMULATION
        </p>
      </div>
    </div>
  );
}
