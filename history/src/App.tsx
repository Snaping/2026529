import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import DynastyDetail from "@/pages/DynastyDetail";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dynasty/:id" element={<DynastyDetail />} />
      </Routes>
    </Router>
  );
}
