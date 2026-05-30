import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Home from "@/pages/Home";
import AirfoilDemo from "@/pages/AirfoilDemo";
import AirflowViz from "@/pages/AirflowViz";
import BirdsComparison from "@/pages/BirdsComparison";

export default function App() {
  return (
    <Router>
      <Navbar />
      <main className="pt-16">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/airfoil" element={<AirfoilDemo />} />
          <Route path="/airflow" element={<AirflowViz />} />
          <Route path="/birds" element={<BirdsComparison />} />
        </Routes>
      </main>
    </Router>
  );
}
