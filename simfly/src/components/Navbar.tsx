import { Bird } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const navLinks = [
  { to: '/', label: '首页' },
  { to: '/airfoil', label: '翼型升力' },
  { to: '/airflow', label: '气流压力' },
  { to: '/birds', label: '鸟类对比' },
]

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[rgba(56,189,248,0.15)] bg-[rgba(10,22,40,0.8)] backdrop-blur-xl">
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        <NavLink to="/" className="flex items-center gap-2 transition-opacity duration-300 hover:opacity-80">
          <Bird className="h-6 w-6 text-sky-light" />
          <span className="font-display text-xl font-bold text-white">SimFly</span>
        </NavLink>
        <div className="flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors duration-300 ${
                  isActive ? 'text-sky-light' : 'text-slate-300 hover:text-sky-light'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  )
}
