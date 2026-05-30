import { Link, NavLink } from "react-router-dom";
import { Eye, Sparkles } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-black/40 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
                <Eye size={22} className="text-gray-900" />
              </div>
              <Sparkles
                size={14}
                className="absolute -top-1 -right-1 text-amber-300 animate-pulse"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                视错觉博物馆
              </h1>
              <p className="text-xs text-gray-400 -mt-0.5">Illusion Museum</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "text-amber-400 bg-amber-400/10"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`
              }
            >
              首页
            </NavLink>
            <NavLink
              to="/gallery"
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "text-amber-400 bg-amber-400/10"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`
              }
            >
              全部错觉
            </NavLink>
          </nav>
        </div>
      </div>
    </header>
  );
}
