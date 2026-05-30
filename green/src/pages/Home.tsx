import { AnimatePresence } from 'framer-motion';
import Globe from '../components/Globe/Globe';
import LatitudeBar from '../components/ClimateZones/LatitudeBar';
import ClimateZoneCard from '../components/ClimateZones/ClimateZoneCard';
import Header from '../components/Layout/Header';
import FooterHint from '../components/Layout/FooterHint';
import Analysis from './Analysis';
import { useClimateStore } from '../store/useClimateStore';

const Home = () => {
  const { currentView, selectedZone } = useClimateStore();

  return (
    <div className="w-full h-full relative overflow-hidden">
      <Header />
      
      <AnimatePresence mode="wait">
        {currentView === 'globe' ? (
          <div key="globe" className="w-full h-full relative">
            <Globe />
            <LatitudeBar />
            <AnimatePresence>
              {selectedZone && <ClimateZoneCard zone={selectedZone} />}
            </AnimatePresence>
            <FooterHint />
          </div>
        ) : (
          <Analysis key="analysis" />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
