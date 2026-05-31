import { NavLink } from 'react-router-dom';
import { Music, BookOpen, Clock, Library } from 'lucide-react';
import { motion } from 'framer-motion';

const Header = () => {
  const navItems = [
    { path: '/', label: '五度圈', icon: Music },
    { path: '/theory', label: '原理说明', icon: BookOpen },
    { path: '/history', label: '学习历史', icon: Clock },
    { path: '/encyclopedia', label: '知识百科', icon: Library },
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 bg-deep-indigo/80 backdrop-blur-xl border-b border-white/10"
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-warm-gold to-glow-gold flex items-center justify-center"
            >
              <Music className="w-5 h-5 text-deep-indigo" />
            </motion.div>
            <div>
              <h1 className="font-display text-xl font-bold gold-text">五度圈</h1>
              <p className="text-xs text-white/50">交互式音乐理论学习平台</p>
            </div>
          </div>

          <nav className="flex items-center gap-1">
            {navItems.map((item, index) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-r from-warm-gold to-glow-gold text-deep-indigo shadow-lg shadow-warm-gold/30'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
