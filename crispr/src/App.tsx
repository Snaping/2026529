import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Breakthroughs from "@/pages/Breakthroughs";
import Navbar from "@/components/layout/Navbar";

export default function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/breakthroughs" element={<Breakthroughs />} />
      </Routes>
    </Router>
  );
}
