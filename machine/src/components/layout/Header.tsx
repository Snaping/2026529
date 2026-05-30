import { NavLink } from 'react-router-dom';
import { Cog, RotateCcw, Box, BarChart3 } from 'lucide-react';

const links = [
  { to: '/', label: '首页', icon: Cog },
  { to: '/crank-slider', label: '曲轴连杆', icon: RotateCcw },
  { to: '/cam-designer', label: '凸轮设计器', icon: Box },
  { to: '/motion-laws', label: '运动规律', icon: BarChart3 },
];

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-mech-bg/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-lg bg-mech-orange/20 flex items-center justify-center group-hover:bg-mech-orange/30 transition-colors">
            <Cog className="w-5 h-5 text-mech-orange" />
          </div>
          <span className="font-orbitron font-bold text-lg tracking-wider">
            <span className="text-white">MECH</span>
            <span className="text-mech-orange"> MOTION</span>
          </span>
        </NavLink>
        <nav className="flex items-center gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-mech-orange bg-mech-orange/10'
                    : 'text-mech-silver/70 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
