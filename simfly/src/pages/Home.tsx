import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Wind, Waves, Bird, ArrowUp, ArrowDown, ArrowRight, ArrowLeft } from 'lucide-react'

interface FlyingBird {
  x: number
  y: number
  speed: number
  size: number
  wingPhase: number
  wingSpeed: number
}

const features = [
  { icon: Wind, title: '翼型升力', desc: '交互式翼型剖面演示，调节攻角观察升力变化', link: '/airfoil' },
  { icon: Waves, title: '气流压力', desc: '可视化气流流线与压力场，理解伯努利原理', link: '/airflow' },
  { icon: Bird, title: '鸟类对比', desc: '对比不同鸟类飞行特点，探索翅膀形态与飞行方式', link: '/birds' },
]

const forces = [
  { icon: ArrowUp, name: '升力 (Lift)', color: 'text-sky-light', bg: 'bg-sky-light/10', desc: '空气流过翼面产生向上的力' },
  { icon: ArrowDown, name: '重力 (Gravity)', color: 'text-sunset', bg: 'bg-sunset/10', desc: '地球引力将鸟向下拉' },
  { icon: ArrowRight, name: '推力 (Thrust)', color: 'text-sky-light', bg: 'bg-sky-light/10', desc: '翅膀扇动产生向前的力' },
  { icon: ArrowLeft, name: '阻力 (Drag)', color: 'text-sunset', bg: 'bg-sunset/10', desc: '空气阻力阻碍前进' },
]

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const birds: FlyingBird[] = Array.from({ length: 7 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.6 + canvas.height * 0.1,
      speed: Math.random() * 1.5 + 0.5,
      size: Math.random() * 20 + 15,
      wingPhase: Math.random() * Math.PI * 2,
      wingSpeed: Math.random() * 0.03 + 0.02,
    }))

    let animId: number
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      birds.forEach((bird) => {
        bird.x -= bird.speed
        bird.wingPhase += bird.wingSpeed
        if (bird.x < -bird.size * 2) {
          bird.x = canvas.width + bird.size * 2
          bird.y = Math.random() * canvas.height * 0.6 + canvas.height * 0.1
        }
        const wingY = Math.sin(bird.wingPhase) * bird.size * 0.3
        ctx.beginPath()
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)'
        ctx.lineWidth = 1.5
        ctx.lineCap = 'round'
        ctx.moveTo(bird.x - bird.size, bird.y + wingY)
        ctx.quadraticCurveTo(
          bird.x - bird.size * 0.3, bird.y - bird.size * 0.15,
          bird.x, bird.y
        )
        ctx.quadraticCurveTo(
          bird.x + bird.size * 0.3, bird.y - bird.size * 0.15,
          bird.x + bird.size, bird.y + wingY
        )
        ctx.stroke()
      })
      animId = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div>
      <style>{`
        @keyframes arrow-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.15); opacity: 0.7; }
        }
        .arrow-pulse { animation: arrow-pulse 2s ease-in-out infinite; }
      `}</style>

      <section className="relative flex h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-sky-deep to-sky-mid">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        <div className="relative z-10 text-center">
          <h1 className="section-title mb-6 text-5xl md:text-7xl">
            <span className="text-gradient-sky">探索飞行的奥秘</span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-300">
            从鸟类的翅膀到空气动力学，深入理解飞行的基本原理
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/airfoil" className="btn-primary">开始探索</Link>
            <Link to="/birds" className="btn-outline">了解更多</Link>
          </div>
        </div>
      </section>

      <section className="px-6 py-24">
        <h2 className="section-title text-center">
          <span className="text-gradient-sky">飞行原理探索</span>
        </h2>
        <p className="mx-auto mb-12 max-w-xl text-center text-slate-400">
          通过交互式模拟，直观理解鸟类飞行的核心原理
        </p>
        <div className="grid gap-8 md:grid-cols-3">
          {features.map((f) => (
            <Link
              key={f.link}
              to={f.link}
              className="glass-card group p-8 transition-all duration-300 hover:-translate-y-2 hover:glow-sky"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-light/10 text-sky-light transition-colors group-hover:bg-sky-light/20">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-display text-xl font-bold text-white">{f.title}</h3>
              <p className="text-sm text-slate-400">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-6 py-24">
        <h2 className="section-title text-center">
          <span className="text-gradient-sky">飞行的四力</span>
        </h2>
        <p className="mx-auto mb-12 max-w-xl text-center text-slate-400">
          鸟类飞行由四种基本作用力决定
        </p>
        <div className="grid gap-6 md:grid-cols-2">
          {forces.map((f) => (
            <div key={f.name} className="glass-card flex items-start gap-4 p-6">
              <div className={`arrow-pulse flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${f.bg} ${f.color}`}>
                <f.icon className="h-6 w-6" />
              </div>
              <div>
                <h3 className={`mb-1 font-display text-lg font-bold ${f.color}`}>{f.name}</h3>
                <p className="text-sm text-slate-400">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
