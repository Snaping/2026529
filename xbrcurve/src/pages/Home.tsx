import HilbertCanvas from '@/components/HilbertCanvas'
import ControlPanel from '@/components/ControlPanel'
import InfoPanel from '@/components/InfoPanel'

export default function Home() {
  return (
    <div className="relative w-screen h-screen overflow-hidden" style={{ background: '#0a0a0f' }}>
      <HilbertCanvas />
      <ControlPanel />
      <InfoPanel />
    </div>
  )
}
