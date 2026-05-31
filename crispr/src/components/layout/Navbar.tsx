import { Link, useLocation } from 'react-router-dom'
import { Dna, Trophy } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const isHome = location.pathname === '/'

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-crispr-border">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-crispr-accent/10 border border-crispr-accent/30 flex items-center justify-center group-hover:border-crispr-accent/60 transition-all">
            <Dna size={16} className="text-crispr-accent" />
          </div>
          <span className="font-display text-sm tracking-wider text-white">
            CRISPR<span className="text-crispr-accent">-Cas9</span>
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-body transition-colors duration-200 flex items-center gap-1.5 ${
              isHome ? 'text-crispr-accent' : 'text-crispr-muted hover:text-white'
            }`}
          >
            <Dna size={14} />
            动画演示
          </Link>
          <Link
            to="/breakthroughs"
            className={`text-sm font-body transition-colors duration-200 flex items-center gap-1.5 ${
              !isHome ? 'text-crispr-accent' : 'text-crispr-muted hover:text-white'
            }`}
          >
            <Trophy size={14} />
            前沿成果
          </Link>
        </div>
      </div>
    </nav>
  )
}
