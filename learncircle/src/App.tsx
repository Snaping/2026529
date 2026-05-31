import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Header from './components/Layout/Header';
import Home from './pages/Home';
import Theory from './pages/Theory';
import History from './pages/History';
import Encyclopedia from './pages/Encyclopedia';

const AnimatedRoutes = () => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/theory" element={<Theory />} />
        <Route path="/history" element={<History />} />
        <Route path="/encyclopedia" element={<Encyclopedia />} />
      </Routes>
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <Router>
      <div className="min-h-screen">
        <div className="ambient-glow" style={{ top: '20%', left: '30%' }} />
        <div className="ambient-glow" style={{ top: '60%', right: '20%', animationDelay: '-4s' }} />
        <Header />
        <AnimatedRoutes />
      </div>
    </Router>
  );
}
