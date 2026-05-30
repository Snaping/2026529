import ElectromagneticInduction from '@/components/ElectromagneticInduction';
import KnowledgeCards from '@/components/KnowledgeCards';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-3">
            <span className="text-4xl">⚡</span>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                电磁感应交互演示
              </h1>
              <p className="text-gray-500 text-sm mt-1">
                探索电与磁的奥秘，理解法拉第电磁感应定律
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <ElectromagneticInduction />
        <KnowledgeCards />
      </main>

      <footer className="bg-white border-t mt-8">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-500 text-sm">
          <p>🔬 物理学习工具 - 让抽象的物理概念变得直观易懂</p>
          <p className="mt-1">基于 React + TypeScript + Canvas 构建</p>
        </div>
      </footer>
    </div>
  );
}