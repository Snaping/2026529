import ControlPanel from './ControlPanel'
import PrinciplePanel from './PrinciplePanel'
import Dashboard from './Dashboard'

export default function SidePanel() {
  return (
    <div className="w-full lg:w-[340px] flex-shrink-0 space-y-3 overflow-y-auto max-h-[calc(100vh-2rem)]">
      <ControlPanel />
      <Dashboard />
      <PrinciplePanel />
    </div>
  )
}
