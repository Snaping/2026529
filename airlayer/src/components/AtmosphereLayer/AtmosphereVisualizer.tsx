import { useAtmosphereStore } from "@/store/useAtmosphereStore";
import {
  atmosphereLayers,
  MAX_ALTITUDE,
  getLayerByAltitude,
} from "@/data/atmosphereData";
import {
  CloudEffect,
  RainEffect,
  LightningEffect,
  PlaneEffect,
  MeteorEffect,
  AuroraEffect,
  StarEffect,
} from "@/components/WeatherEffects";
import type { LayerId } from "@/types";

export function AtmosphereVisualizer() {
  const { currentAltitude, selectedLayerId, setSelectedLayer, setShowDetailPanel } =
    useAtmosphereStore();

  const currentLayer = getLayerByAltitude(currentAltitude);

  const getLayerHeight = (start: number, end: number) => {
    return ((end - start) / MAX_ALTITUDE) * 100;
  };

  const getIndicatorPosition = () => {
    return 100 - (currentAltitude / MAX_ALTITUDE) * 100;
  };

  const handleLayerClick = (layerId: string) => {
    setSelectedLayer(layerId as LayerId);
    setShowDetailPanel(true);
  };

  const renderWeatherEffects = (layerId: string) => {
    switch (layerId) {
      case "troposphere":
        return (
          <>
            <CloudEffect count={6} />
            <RainEffect count={20} />
            <LightningEffect count={1} />
          </>
        );
      case "stratosphere":
        return <PlaneEffect count={2} />;
      case "mesosphere":
        return <MeteorEffect count={3} />;
      case "thermosphere":
        return (
          <>
            <StarEffect count={80} />
            <AuroraEffect />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative h-full min-h-[600px] rounded-2xl overflow-hidden shadow-2xl">
      <div className="absolute inset-0 bg-gradient-to-b from-space-900 via-space-800 to-space-700" />

      {[...atmosphereLayers].reverse().map((layer, index) => {
        const heightPercent = getLayerHeight(
          layer.altitudeRange[0],
          layer.altitudeRange[1]
        );
        const isSelected = selectedLayerId === layer.id;
        const bottomPosition = getLayerHeight(0, layer.altitudeRange[0]);
        const isVeryThin = heightPercent < 6;
        const isThin = heightPercent < 10;

        return (
          <div
            key={layer.id}
            className={`absolute left-0 right-0 cursor-pointer transition-all duration-500 ${
              isSelected ? "z-10" : "z-0"
            }`}
            style={{
              bottom: `${bottomPosition}%`,
              height: `${heightPercent}%`,
              background: `linear-gradient(180deg, ${layer.color.end}22 0%, ${layer.color.start}33 50%, ${layer.color.end}22 100%)`,
            }}
            onClick={() => handleLayerClick(layer.id)}
          >
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${
                isSelected ? "opacity-100" : "opacity-60"
              }`}
              style={{
                background: `linear-gradient(180deg, transparent 0%, ${layer.color.start}11 50%, transparent 100%)`,
              }}
            />

            {renderWeatherEffects(layer.id)}

            <div
              className={`absolute z-20 ${
                isVeryThin
                  ? "left-3 top-1/2 -translate-y-1/2"
                  : isThin
                  ? "left-4 top-1/2 -translate-y-1/2"
                  : "left-5 top-1/2 -translate-y-1/2"
              }`}
            >
              <div
                className={`backdrop-blur-md transition-all duration-300 ${
                  isVeryThin
                    ? "px-2 py-0.5 rounded"
                    : isThin
                    ? "px-2.5 py-1 rounded-md"
                    : "px-3 py-2 rounded-lg"
                } ${
                  isSelected
                    ? "bg-white/20 scale-105"
                    : "bg-white/10 hover:bg-white/15"
                }`}
                style={{
                  boxShadow: isSelected
                    ? `0 0 20px ${layer.color.start}66`
                    : "none",
                }}
              >
                <h3
                  className={`font-display font-bold ${
                    isVeryThin ? "text-xs" : isThin ? "text-sm" : "text-base"
                  }`}
                  style={{ color: layer.color.start }}
                >
                  {layer.name}
                </h3>
                {!isThin && (
                  <p className="text-xs text-white/70 mt-0.5">{layer.nameEn}</p>
                )}
              </div>
            </div>

            {!isThin && (
              <div className="absolute right-5 top-1/2 -translate-y-1/2 z-20 text-right">
                <p className="text-xs text-white/60">
                  {layer.altitudeRange[0]} - {layer.altitudeRange[1]} km
                </p>
                <p className="text-[10px] text-white/50 mt-0.5">
                  {layer.temperatureRange[0]}°C ~ {layer.temperatureRange[1]}°C
                </p>
              </div>
            )}

            {isThin && !isVeryThin && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20">
                <p className="text-[10px] text-white/50">
                  {layer.altitudeRange[0]}-{layer.altitudeRange[1]}km
                </p>
              </div>
            )}

            <div
              className="absolute left-0 right-0 h-px"
              style={{
                top: 0,
                background: `linear-gradient(90deg, transparent 0%, ${layer.color.start}66 50%, transparent 100%)`,
              }}
            />

            {isSelected && (
              <div
                className="absolute inset-0 border-2 rounded-lg pointer-events-none animate-pulse"
                style={{ borderColor: `${layer.color.start}66` }}
              />
            )}
          </div>
        );
      })}

      <div
        className="absolute left-0 right-0 z-30 transition-all duration-100 ease-linear"
        style={{ top: `${getIndicatorPosition()}%` }}
      >
        <div className="relative h-1">
          <div
            className="absolute inset-0 bg-temp-curve"
            style={{ boxShadow: "0 0 15px #06d6a0, 0 0 30px #06d6a066" }}
          />
          <div className="absolute -left-2 -top-2 w-5 h-5 rounded-full bg-temp-curve border-2 border-white shadow-lg" />
          <div className="absolute -left-24 -top-8 bg-space-800/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-temp-curve/30">
            <p className="font-display text-sm text-temp-curve font-bold">
              {currentAltitude.toFixed(1)} km
            </p>
          </div>
        </div>
      </div>

      <div className="absolute left-2 top-0 bottom-0 flex flex-col justify-between py-4 z-40">
        {[0, 100, 200, 300, 400, 500, 600].map((altitude) => (
          <div key={altitude} className="flex items-center gap-2">
            <div className="w-3 h-px bg-white/30" />
            <span className="text-xs text-white/50 font-mono">
              {altitude}km
            </span>
          </div>
        ))}
      </div>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-40">
        <div className="bg-space-800/90 backdrop-blur-md px-5 py-2 rounded-xl border border-white/10 shadow-lg">
          {currentLayer ? (
            <p className="text-center">
              <span className="text-white/60 text-xs">当前位置：</span>
              <span
                className="font-display font-bold text-base ml-2"
                style={{ color: currentLayer.color.start }}
              >
                {currentLayer.name}
              </span>
              <span className="text-white/50 text-xs ml-2">
                {currentAltitude.toFixed(0)} km
              </span>
            </p>
          ) : (
            <p className="text-white/60 text-sm">探索大气层</p>
          )}
        </div>
      </div>
    </div>
  );
}
