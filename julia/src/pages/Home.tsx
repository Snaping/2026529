import { useState, useCallback } from 'react';
import { JuliaCanvas } from '@/components/JuliaCanvas';
import { ControlPanel } from '@/components/ControlPanel';
import { StatusBar } from '@/components/StatusBar';
import { KeyboardHints } from '@/components/KeyboardHints';
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation';

export default function Home() {
  const [fps, setFps] = useState(0);

  useKeyboardNavigation();

  const handleFpsUpdate = useCallback((newFps: number) => {
    setFps(newFps);
  }, []);

  return (
    <div className="fixed inset-0 bg-[#0a0a0f] overflow-hidden">
      <JuliaCanvas onFpsUpdate={handleFpsUpdate} />
      <KeyboardHints />
      <ControlPanel />
      <StatusBar fps={fps} />
    </div>
  );
}