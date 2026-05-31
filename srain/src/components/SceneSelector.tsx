import { useSimStore, GEO_SCENES } from '@/store/simulation'
import { MapPin } from 'lucide-react'

export default function SceneSelector() {
  const { selectedScene, setScene } = useSimStore()

  const impactColors: Record<string, string> = {
    low: '#4ade80',
    medium: '#facc15',
    high: '#ff6b35',
    critical: '#ef4444',
  }

  return (
    <div className="fixed top-4 right-4 z-20 animate-slide-in-right">
      <div className="glass-panel p-4 w-64">
        <div className="flex items-center gap-2 mb-3">
          <MapPin size={16} className="text-acid-sky" />
          <span className="font-display text-xs tracking-widest text-acid-sky">
            地理场景
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {GEO_SCENES.map((scene) => {
            const isActive = selectedScene === scene.id
            const impactColor = impactColors[scene.impactLevel]
            return (
              <button
                key={scene.id}
                onClick={() => setScene(scene.id)}
                className={`relative p-3 rounded-xl text-left transition-all duration-300 ${
                  isActive
                    ? 'glass-card ring-1 ring-acid-sky/40'
                    : 'hover:bg-white/5'
                }`}
              >
                <div className="text-2xl mb-1">{scene.icon}</div>
                <div className="text-xs font-medium text-acid-cloud/80">{scene.name}</div>
                {isActive && (
                  <div
                    className="absolute top-2 right-2 w-2 h-2 rounded-full"
                    style={{ backgroundColor: impactColor, boxShadow: `0 0 6px ${impactColor}` }}
                  />
                )}
              </button>
            )
          })}
        </div>

        {GEO_SCENES.filter((s) => s.id === selectedScene).map((scene) => (
          <div key={scene.id} className="mt-3 p-3 rounded-lg bg-white/5 animate-fade-in">
            <p className="text-xs text-acid-cloud/60 mb-2">{scene.description}</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-acid-cloud/40">土壤pH</span>
                <div className="font-display text-sm" style={{ color: scene.soilPh < 4.5 ? '#ef4444' : '#facc15' }}>
                  {scene.soilPh}
                </div>
              </div>
              <div>
                <span className="text-acid-cloud/40">水体pH</span>
                <div className="font-display text-sm" style={{ color: scene.waterPh < 4.5 ? '#ef4444' : '#facc15' }}>
                  {scene.waterPh}
                </div>
              </div>
            </div>
            <div className="mt-2 text-xs">
              <span className="text-acid-cloud/40">影响等级</span>
              <span
                className="ml-2 font-medium"
                style={{ color: impactColors[scene.impactLevel] }}
              >
                {scene.impactLevel === 'low' ? '低' : scene.impactLevel === 'medium' ? '中' : scene.impactLevel === 'high' ? '高' : '严重'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
