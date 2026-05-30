import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/hero/HeroSection';
import FluidDynamicsSection from '@/components/fluid/FluidDynamicsSection';
import NonlinearAnalysisSection from '@/components/nonlinear/NonlinearAnalysisSection';
import ApplicationsSection from '@/components/applications/ApplicationsSection';
import InteractiveLabSection from '@/components/lab/InteractiveLabSection';

export default function Home() {
  return (
    <div className="min-h-screen bg-deep-blue text-flow-white">
      <Navbar />
      
      <main>
        <HeroSection />
        <FluidDynamicsSection />
        <NonlinearAnalysisSection />
        <ApplicationsSection />
        <InteractiveLabSection />
      </main>
      
      <Footer />
    </div>
  );
}
