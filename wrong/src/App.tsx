import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Gallery from "@/pages/Gallery";
import IllusionDetail from "@/pages/IllusionDetail";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/illusion/:id" element={<IllusionDetail />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}
