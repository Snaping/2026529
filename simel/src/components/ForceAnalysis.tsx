import { useMemo } from 'react';
import { useSimulationStore } from '@/store/simulationStore';
import { Target } from 'lucide-react';

export default function ForceAnalysis() {
  const result = useSimulationStore((s) => s.result);
  const selectedSection = useSimulationStore((s) => s.selectedSection);
  const bladeSections = useSimulationStore((s) => s.bladeSections);
  const rotorRadius = useSimulationStore((s) => s.rotorRadius);
  const hubRadius = useSimulationStore((s) => s.hubRadius);

  const section = result?.sectionForces[selectedSection];
  const sectionParam = bladeSections[selectedSection];

  const svgMarkup = useMemo(() => {
    if (!section || !sectionParam) return '';

    const cx = 160;
    const cy = 140;
    const chordPx = 100;
    const inflowAngle = (section.inflowAngle * Math.PI) / 180;

    const maxForce = Math.max(
      Math.abs(section.lift),
      Math.abs(section.drag),
      Math.abs(section.tangentialForce),
      Math.abs(section.normalForce),
      1
    );
    const scale = 60 / maxForce;

    const liftDx = -Math.sin(inflowAngle) * section.lift * scale;
    const liftDy = Math.cos(inflowAngle) * section.lift * scale;
    const dragDx = Math.cos(inflowAngle) * section.drag * scale;
    const dragDy = Math.sin(inflowAngle) * section.drag * scale;
    const tangDx = Math.sin(inflowAngle) * section.tangentialForce * scale;
    const tangDy = Math.cos(inflowAngle) * section.tangentialForce * scale;
    const normDx = -Math.cos(inflowAngle) * section.normalForce * scale;
    const normDy = -Math.sin(inflowAngle) * section.normalForce * scale;

    const arrow = (x1: number, y1: number, x2: number, y2: number, color: string) => {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const hs = 6;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2.5" stroke-linecap="round"/><polygon points="${x2},${y2} ${x2 - hs * Math.cos(angle - 0.4)},${y2 - hs * Math.sin(angle - 0.4)} ${x2 - hs * Math.cos(angle + 0.4)},${y2 - hs * Math.sin(angle + 0.4)}" fill="${color}"/>`;
    };

    const airfoilParts: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const x = t * chordPx;
      const thickness = 12 * Math.sqrt(t) * (1 - t) * (1 - t) + 2;
      airfoilParts.push(`${i === 0 ? 'M' : 'L'} ${cx - chordPx / 2 + x} ${cy - thickness}`);
    }
    for (let i = 20; i >= 0; i--) {
      const t = i / 20;
      const x = t * chordPx;
      const thickness = 12 * Math.sqrt(t) * (1 - t) * (1 - t) + 2;
      airfoilParts.push(`L ${cx - chordPx / 2 + x} ${cy + thickness * 0.4}`);
    }
    airfoilParts.push('Z');
    const airfoilD = airfoilParts.join(' ');

    const windArrowSvg = `<line x1="${cx - 80}" y1="${cy - 60}" x2="${cx - 40}" y2="${cy - 60}" stroke="#00E5CC" stroke-width="1.5" stroke-dasharray="4,3"/><polygon points="${cx - 40},${cy - 60} ${cx - 46},${cy - 63} ${cx - 46},${cy - 57}" fill="#00E5CC"/><text x="${cx - 60}" y="${cy - 66}" fill="#00E5CC" font-size="9" text-anchor="middle" font-family="Rajdhani, sans-serif">V</text>`;

    const r = 30;
    const startAngle = 0;
    const endAngle = -inflowAngle;
    const sx = cx + r * Math.cos(startAngle);
    const sy = cy + r * Math.sin(startAngle);
    const ex = cx + r * Math.cos(endAngle);
    const ey = cy + r * Math.sin(endAngle);
    const largeArc = Math.abs(endAngle - startAngle) > Math.PI ? 1 : 0;
    const inflowArcSvg = `<path d="M ${sx} ${sy} A ${r} ${r} 0 ${largeArc} 0 ${ex} ${ey}" fill="none" stroke="#FF6B35" stroke-width="1.5" stroke-dasharray="3,2"/><text x="${cx + r + 6}" y="${cy - 8}" fill="#FF6B35" font-size="9" font-family="Rajdhani, sans-serif">φ=${section.inflowAngle.toFixed(1)}°</text>`;

    const liftArrow = arrow(cx, cy, cx + liftDx, cy - liftDy, '#00E5CC');
    const liftLabel = `<text x="${cx + liftDx + 4}" y="${cy - liftDy - 4}" fill="#00E5CC" font-size="9" font-family="Rajdhani, sans-serif">L</text>`;

    const dragArrow = arrow(cx, cy, cx + dragDx, cy - dragDy, '#FF6B35');
    const dragLabel = `<text x="${cx + dragDx + 4}" y="${cy - dragDy - 4}" fill="#FF6B35" font-size="9" font-family="Rajdhani, sans-serif">D</text>`;

    const tangArrow = arrow(cx, cy, cx + tangDx, cy + tangDy, '#FFD700');
    const tangLabel = `<text x="${cx + tangDx + 4}" y="${cy + tangDy - 4}" fill="#FFD700" font-size="9" font-family="Rajdhani, sans-serif">Ft</text>`;

    const normArrow = arrow(cx, cy, cx + normDx, cy + normDy, '#FF4488');
    const normLabel = `<text x="${cx + normDx + 4}" y="${cy + normDy - 4}" fill="#FF4488" font-size="9" font-family="Rajdhani, sans-serif">Fn</text>`;

    const refLine = `<line x1="${cx - 70}" y1="${cy}" x2="${cx + 80}" y2="${cy}" stroke="#334455" stroke-width="0.5" stroke-dasharray="2,2"/>`;

    return `
      <defs>
        <linearGradient id="airfoilFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2a4a6a"/>
          <stop offset="100%" stop-color="#1a3050"/>
        </linearGradient>
      </defs>
      <path d="${airfoilD}" fill="url(#airfoilFill)" stroke="#4a7a9a" stroke-width="1.5"/>
      ${windArrowSvg}
      ${inflowArcSvg}
      ${liftArrow}${liftLabel}
      ${dragArrow}${dragLabel}
      ${tangArrow}${tangLabel}
      ${normArrow}${normLabel}
      ${refLine}
    `;
  }, [section, sectionParam]);

  if (!result || !section) return null;

  return (
    <div className="glass-panel p-4 rounded-xl h-full overflow-y-auto">
      <h2 className="text-sm font-bold text-[#E8F0FE] mb-3 flex items-center gap-2">
        <Target size={16} className="text-[#00E5CC]" />
        受力分析 · 截面 #{selectedSection + 1}
      </h2>

      <div className="bg-[#0d1f35] rounded-lg p-2 mb-3">
        <svg viewBox="0 0 320 260" className="w-full h-auto" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">攻角 α</div>
          <div className="text-[#00E5CC] font-mono text-sm">{section.angleOfAttack.toFixed(2)}°</div>
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">入流角 φ</div>
          <div className="text-[#FF6B35] font-mono text-sm">{section.inflowAngle.toFixed(2)}°</div>
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">升力 Cl</div>
          <div className="text-[#00E5CC] font-mono text-sm">{section.cl.toFixed(4)}</div>
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">阻力 Cd</div>
          <div className="text-[#FF6B35] font-mono text-sm">{section.cd.toFixed(4)}</div>
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">升力 L</div>
          <div className="text-[#00E5CC] font-mono text-sm">{section.lift.toFixed(1)} N/m</div>
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">阻力 D</div>
          <div className="text-[#FF6B35] font-mono text-sm">{section.drag.toFixed(1)} N/m</div>
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">切向力 Ft</div>
          <div className="text-[#FFD700] font-mono text-sm">{section.tangentialForce.toFixed(1)} N/m</div>
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">法向力 Fn</div>
          <div className="text-[#FF4488] font-mono text-sm">{section.normalForce.toFixed(1)} N/m</div>
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">轴向诱导因子 a</div>
          <div className="text-[#E8F0FE] font-mono text-sm">{section.axialInduction.toFixed(4)}</div>
        </div>
        <div className="bg-[#0d1f35] rounded-lg p-2">
          <div className="text-[#8899aa] mb-0.5">切向诱导因子 a'</div>
          <div className="text-[#E8F0FE] font-mono text-sm">{section.tangentialInduction.toFixed(4)}</div>
        </div>
      </div>

      <div className="mt-3 flex gap-3 text-[10px]">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#00E5CC]" /> 升力L</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#FF6B35]" /> 阻力D</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#FFD700]" /> 切向Ft</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#FF4488]" /> 法向Fn</span>
      </div>
    </div>
  );
}
