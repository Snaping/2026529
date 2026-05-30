import { Heart, Github, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative bg-midnight/50 border-t border-white/10 pt-16 pb-8">
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
      
      <div className="container mx-auto px-4 relative">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">
          <div>
            <h3 className="font-serif-sc text-2xl font-bold mb-4 gradient-text">
              科学可视化项目
            </h3>
            <p className="text-light-slate text-sm leading-relaxed mb-4">
              本项目旨在通过可视化动画，让更多人了解韦东奕教授在流体力学和非线性分析领域的杰出贡献，激发对基础科学的兴趣。
            </p>
            <p className="text-slate text-xs">
              数学是科学的语言，可视化是理解的桥梁。
            </p>
          </div>
          
          <div>
            <h4 className="font-semibold text-flow-white mb-4">相关链接</h4>
            <ul className="space-y-3">
              <li>
                <a href="https://www.math.pku.edu.cn/" target="_blank" rel="noopener noreferrer" className="text-light-slate hover:text-fluid-cyan transition-colors flex items-center space-x-2 text-sm group">
                  <span>北京大学数学科学学院</span>
                  <ExternalLink className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </a>
              </li>
              <li>
                <a href="https://arxiv.org/" target="_blank" rel="noopener noreferrer" className="text-light-slate hover:text-fluid-cyan transition-colors flex items-center space-x-2 text-sm group">
                  <span>arXiv 论文预印本</span>
                  <ExternalLink className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </a>
              </li>
              <li>
                <a href="https://www.claymath.org/millennium-problems" target="_blank" rel="noopener noreferrer" className="text-light-slate hover:text-fluid-cyan transition-colors flex items-center space-x-2 text-sm group">
                  <span>千禧年七大数学难题</span>
                  <ExternalLink className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-semibold text-flow-white mb-4">研究领域</h4>
            <div className="flex flex-wrap gap-2">
              {[
                '偏微分方程', '流体力学', '非线性分析', '调和分析',
                '几何分析', '数学物理', '计算流体力学', '动力系统'
              ].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 text-xs rounded-full bg-deep-blue/50 text-light-slate border border-white/10"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate text-sm flex items-center space-x-1">
            <span>Made with</span>
            <Heart className="w-4 h-4 text-energy-orange fill-current" />
            <span>for Science</span>
          </p>
          <p className="text-slate text-xs text-center md:text-right">
            本网站仅用于科普教育目的。数学公式和动画演示基于公开学术成果。<br />
            如有任何错误或建议，欢迎指正。
          </p>
        </div>
      </div>
    </footer>
  );
}
