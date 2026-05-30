import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "@/components/layout/Header";
import Home from "@/pages/Home";
import CrankSlider from "@/pages/CrankSlider";
import CamDesigner from "@/pages/CamDesigner";
import MotionLaws from "@/pages/MotionLaws";

export default function App() {
  return (
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/crank-slider" element={<CrankSlider />} />
        <Route path="/cam-designer" element={<CamDesigner />} />
        <Route path="/motion-laws" element={<MotionLaws />} />
      </Routes>
    </Router>
  );
}
