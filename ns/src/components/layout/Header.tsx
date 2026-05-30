import { Link, useLocation } from 'react-router-dom';
import { Atom, Home, Compass, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', label: '演示控制台', icon: Home },
  { path: '/explore', label: '磁场探索', icon: Compass },
  { path: '/applications', label: '应用展示', icon: BookOpen }
];

export default function Header() {
  const location = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="relative">
            <Atom className="w-8 h-8 text-cyan-400 transition-transform duration-500 group-hover:rotate-180" />
            <div className="absolute inset-0 bg-cyan-400/30 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
          <div>
            <h1 
              className="text-xl font-bold text-white tracking-wide"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              MAGNETIC FIELD
            </h1>
            <p className="text-[10px] text-cyan-400/80 tracking-widest">
              磁感线演示平台
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 bg-slate-900/60 backdrop-blur-md rounded-full px-2 py-1.5 border border-slate-700/30">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300',
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 shadow-lg shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-900/60 backdrop-blur-md rounded-full px-3 py-1.5 border border-slate-700/30">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
            <span className="text-xs text-slate-400">实时计算中</span>
          </div>
        </div>
      </div>
    </header>
  );
}
