import { Link, useLocation } from "react-router-dom";
import { Mountain, Gem, Home } from "lucide-react";

const links = [
  { to: "/", label: "首页", icon: Home },
  { to: "/fossil", label: "化石形成", icon: Mountain },
  { to: "/jade", label: "和田玉", icon: Gem },
] as const;

export default function Navbar() {
  const { pathname } = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6 bg-stone-900/70 backdrop-blur-lg border-b border-stone-700/50">
      <div className="flex items-center gap-2">
        <Mountain className="w-6 h-6 text-amber-400" />
        <span className="text-lg font-bold text-stone-100">地质动画</span>
      </div>

      <div className="flex items-center gap-1">
        {links.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? "text-amber-400 bg-amber-400/10"
                  : "text-stone-400 hover:text-stone-200 hover:bg-stone-700/50"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
