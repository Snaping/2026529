import { useState, useEffect } from 'react';
import { Menu, X, Atom, Waves, Brain, Briefcase, FlaskConical } from 'lucide-react';
import { useScrollAnimation, scrollToSection } from '@/hooks/useScrollAnimation';

const navItems = [
  { id: 'hero', label: '首页', icon: Atom },
  { id: 'fluids', label: '流体力学', icon: Waves },
  { id: 'nonlinear', label: '非线性分析', icon: Brain },
  { id: 'applications', label: '实际应用', icon: Briefcase },
  { id: 'lab', label: '交互实验', icon: FlaskConical },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { scrollProgress, currentSection } = useScrollAnimation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (id: string) => {
    scrollToSection(id);
    setIsOpen(false);
  };

  return (
    <>
      <div className="fixed top-0 left-0 right-0 h-1 bg-midnight z-50">
        <div
          className="h-full bg-gradient-to-r from-fluid-cyan via-matrix-green to-math-purple transition-all duration-100"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
      
      <nav className={`fixed top-1 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled ? 'bg-deep-blue/90 backdrop-blur-lg border-b border-white/10' : 'bg-transparent'
      }`}>
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => handleNavClick('hero')}
              className="flex items-center space-x-2 group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fluid-cyan to-math-purple flex items-center justify-center group-hover:scale-110 transition-transform">
                <Atom className="w-6 h-6 text-deep-blue" />
              </div>
              <span className="font-serif-sc font-bold text-xl gradient-text hidden sm:block">
                韦东奕 · 科学可视化
              </span>
            </button>
            
            <div className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-300 ${
                      isActive
                        ? 'bg-fluid-cyan/20 text-fluid-cyan'
                        : 'text-light-slate hover:text-flow-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden p-2 rounded-lg text-flow-white hover:bg-white/10 transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        
        {isOpen && (
          <div className="md:hidden bg-deep-blue/95 backdrop-blur-lg border-t border-white/10">
            <div className="container mx-auto px-4 py-4 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full px-4 py-3 rounded-lg flex items-center space-x-3 transition-all duration-300 ${
                      isActive
                        ? 'bg-fluid-cyan/20 text-fluid-cyan'
                        : 'text-light-slate hover:text-flow-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
