import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from '@/components/layout/Header';
import ConsolePage from '@/pages/ConsolePage';
import ExplorePage from '@/pages/ExplorePage';
import ApplicationsPage from '@/pages/ApplicationsPage';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <Header />
        <Routes>
          <Route path="/" element={<ConsolePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/applications" element={<ApplicationsPage />} />
        </Routes>
      </div>
    </Router>
  );
}
