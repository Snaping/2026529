import { useGameStore } from '@/store/gameStore'
import StartScreen from '@/components/StartScreen'
import GameScreen from '@/components/GameScreen'
import SettlementScreen from '@/components/SettlementScreen'

export default function App() {
  const phase = useGameStore((s) => s.phase)

  if (phase === 'start') return <StartScreen />
  if (phase === 'settlement') return <SettlementScreen />
  return <GameScreen />
}
