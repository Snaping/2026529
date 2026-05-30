import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useIllusion } from "@/hooks/useIllusion";
import { useIllusionStore } from "@/store/illusionStore";
import IllusionCanvas from "@/components/detail/IllusionCanvas";
import ControlPanel from "@/components/detail/ControlPanel";
import ExplanationPanel from "@/components/detail/ExplanationPanel";
import RelatedIllusions from "@/components/detail/RelatedIllusions";
import Slider from "@/components/ui/Slider";

export default function IllusionDetail() {
  const { id } = useParams<{ id: string }>();
  const illusion = useIllusion(id || "");
  const { params, isRevealed, setIllusion, setParam, resetParams, toggleReveal, currentIllusion } =
    useIllusionStore();

  useEffect(() => {
    if (illusion && illusion.id !== currentIllusion?.id) {
      setIllusion(illusion);
    }
  }, [illusion, currentIllusion, setIllusion]);

  if (!illusion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400">未找到该错觉</p>
          <Link to="/gallery" className="inline-flex items-center gap-2 mt-4 text-amber-400 hover:text-amber-300">
            <ArrowLeft size={16} />
            返回浏览
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <Link
        to="/gallery"
        className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
      >
        <ArrowLeft size={18} />
        返回全部错觉
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <IllusionCanvas
            illusionId={illusion.id}
            params={params}
            isRevealed={isRevealed}
          />
          <RelatedIllusions ids={illusion.relatedIds} />
        </div>

        <div className="lg:col-span-4 space-y-6">
          <ExplanationPanel illusion={illusion} />

          <ControlPanel
            onReveal={toggleReveal}
            onReset={resetParams}
            isRevealed={isRevealed}
            hasReveal={illusion.hasReveal}
          >
            {illusion.parameters.length > 0 && (
            <div className="space-y-5">
              <h4 className="text-sm font-semibold text-gray-200">
                交互参数
              </h4>
              {illusion.parameters.map((p) => (
                <Slider
                  key={p.key}
                  label={p.label}
                  value={params[p.key] ?? p.default}
                  min={p.min}
                  max={p.max}
                  step={p.step}
                  onChange={(v) => setParam(p.key, v)}
                />
              ))}
            </div>
          )}
          </ControlPanel>
        </div>
      </div>
    </div>
  );
}
