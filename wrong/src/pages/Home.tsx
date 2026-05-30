import HeroSection from "@/components/home/HeroSection";
import CategoryNav from "@/components/home/CategoryNav";
import FeaturedIllusions from "@/components/home/FeaturedIllusions";
import { illusions } from "@/illusions/data";
import { categories } from "@/illusions/categories";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <CategoryNav />
      <FeaturedIllusions />

      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatCard number={illusions.length} label="错觉现象" />
            <StatCard number={categories.length} label="科学类别" />
            <StatCard number="5+" label="科学原理" />
            <StatCard number="100+" label="可调节参数" />
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ number, label }: { number: number | string; label: string }) {
  return (
    <div className="text-center p-6 rounded-xl border border-white/5 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors duration-300">
      <div
        className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent mb-2"
        style={{ fontFamily: "'Playfair Display', serif" }}
      >
        {number}
      </div>
      <div className="text-gray-400 text-sm">{label}</div>
    </div>
  );
}
