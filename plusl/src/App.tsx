import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import StarBackground from './components/layout/StarBackground';
import HomePage from './pages/HomePage';
import PulsarPage from './pages/PulsarPage';
import EclipsePage from './pages/EclipsePage';
import OrbitalPage from './pages/OrbitalPage';
import GravitationalLensPage from './pages/GravitationalLensPage';

export default function App() {
  return (
    <Router>
      <div className="relative min-h-screen bg-space-950 overflow-hidden">
        <StarBackground />
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pulsar" element={<PulsarPage />} />
          <Route path="/eclipse" element={<EclipsePage />} />
          <Route path="/orbital" element={<OrbitalPage />} />
          <Route path="/lensing" element={<GravitationalLensPage />} />
        </Routes>
      </div>
    </Router>
  );
}
