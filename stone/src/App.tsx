import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import FossilPage from "@/pages/FossilPage";
import JadePage from "@/pages/JadePage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/fossil" element={<FossilPage />} />
        <Route path="/jade" element={<JadePage />} />
      </Routes>
    </Router>
  );
}
