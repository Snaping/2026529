import { useMemo } from "react";
import { useAtmosphereStore } from "@/store/useAtmosphereStore";
import {
  temperaturePoints,
  MAX_ALTITUDE,
  getTemperatureAtAltitude,
  getLayerByAltitude,
} from "@/data/atmosphereData";
import type { TemperaturePoint } from "@/types";

export function TemperatureChart() {
  const { currentAltitude, selectedLayerId, setSelectedLayer, setShowDetailPanel } =
    useAtmosphereStore();

  const currentTemp = getTemperatureAtAltitude(currentAltitude);
  const currentLayer = getLayerByAltitude(currentAltitude);

  const chartWidth = 400;
  const chartHeight = 600;
  const paddingLeft = 60;
  const paddingRight = 40;
  const paddingTop = 30;
  const paddingBottom = 30;

  const minTemp = -120;
  const maxTemp = 1600;

  const plotWidth = chartWidth - paddingLeft - paddingRight;
  const plotHeight = chartHeight - paddingTop - paddingBottom;

  const mapTempToX = (temp: number) => {
    const ratio = (temp - minTemp) / (maxTemp - minTemp);
    return paddingLeft + ratio * plotWidth;
  };

  const mapAltitudeToY = (altitude: number) => {
    const ratio = altitude / MAX_ALTITUDE;
    return chartHeight - paddingBottom - ratio * plotHeight;
  };

  const pathData = useMemo(() => {
    let d = "";
    temperaturePoints.forEach((point: TemperaturePoint, index: number) => {
      const x = mapTempToX(point.temperature);
      const y = mapAltitudeToY(point.altitude);
      if (index === 0) {
        d += `M ${x} ${y}`;
      } else {
        const prevPoint = temperaturePoints[index - 1];
        const prevX = mapTempToX(prevPoint.temperature);
        const prevY = mapAltitudeToY(prevPoint.altitude);
        const cpx1 = prevX + (x - prevX) * 0.5;
        const cpy1 = prevY;
        const cpx2 = prevX + (x - prevX) * 0.5;
        const cpy2 = y;
        d += ` C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${x} ${y}`;
      }
    });
    return d;
  }, []);

  const indicatorX = mapTempToX(currentTemp);
  const indicatorY = mapAltitudeToY(currentAltitude);

  const tempTicks = [-100, -50, 0, 50, 200, 500, 1000, 1500];
  const altitudeTicks = [0, 100, 200, 300, 400, 500, 600];

  const handlePointClick = (layerId: string) => {
    setSelectedLayer(layerId as any);
    setShowDetailPanel(true);
  };

  return (
    <div className="bg-space-800/50 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-2xl">
      <h2 className="font-display text-2xl font-bold text-center mb-6 bg-gradient-to-r from-temp-curve to-cyan-400 bg-clip-text text-transparent">
        温度 - 高度变化曲线
      </h2>

      <div className="relative overflow-auto">
        <svg
          width={chartWidth}
          height={chartHeight}
          className="mx-auto"
          style={{ minWidth: chartWidth }}
        >
          <defs>
            <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff6b35" />
              <stop offset="25%" stopColor="#48cae4" />
              <stop offset="50%" stopColor="#7209b7" />
              <stop offset="75%" stopColor="#ffbe0b" />
              <stop offset="100%" stopColor="#fb5607" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="strongGlow">
              <feGaussianBlur stdDeviation="6" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {tempTicks.map((temp) => (
            <g key={temp}>
              <line
                x1={mapTempToX(temp)}
                y1={paddingTop}
                x2={mapTempToX(temp)}
                y2={chartHeight - paddingBottom}
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="4,4"
              />
              <text
                x={mapTempToX(temp)}
                y={chartHeight - paddingBottom + 20}
                textAnchor="middle"
                fill="rgba(255,255,255,0.5)"
                fontSize="11"
              >
                {temp}°C
              </text>
            </g>
          ))}

          {altitudeTicks.map((alt) => (
            <g key={alt}>
              <line
                x1={paddingLeft}
                y1={mapAltitudeToY(alt)}
                x2={chartWidth - paddingRight}
                y2={mapAltitudeToY(alt)}
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="4,4"
              />
              <text
                x={paddingLeft - 10}
                y={mapAltitudeToY(alt) + 4}
                textAnchor="end"
                fill="rgba(255,255,255,0.5)"
                fontSize="11"
              >
                {alt}km
              </text>
            </g>
          ))}

          <path
            d={pathData}
            fill="none"
            stroke="url(#curveGradient)"
            strokeWidth="4"
            strokeLinecap="round"
            filter="url(#glow)"
            className="animate-pulse"
          />

          <path
            d={pathData}
            fill="none"
            stroke="#06d6a0"
            strokeWidth="1"
            strokeDasharray="8,4"
            opacity="0.5"
          />

          {temperaturePoints.map((point: TemperaturePoint, index: number) => {
            const layer = getLayerByAltitude(
              point.altitude > 0 ? point.altitude - 1 : 0
            );
            const isSelected = selectedLayerId === point.layerId;
            const x = mapTempToX(point.temperature);
            const y = mapAltitudeToY(point.altitude);

            return (
              <g
                key={index}
                className="cursor-pointer"
                onClick={() => handlePointClick(point.layerId)}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected ? 10 : 7}
                  fill={layer?.color.start || "#06d6a0"}
                  stroke="white"
                  strokeWidth="2"
                  filter={isSelected ? "url(#strongGlow)" : "url(#glow)"}
                  className="transition-all duration-300 hover:r-10"
                />
                {point.isBoundary && (
                  <text
                    x={x + 15}
                    y={y - 10}
                    fill="white"
                    fontSize="10"
                    fontWeight="bold"
                  >
                    {point.temperature}°C
                  </text>
                )}
              </g>
            );
          })}

          <g>
            <line
              x1={indicatorX}
              y1={indicatorY}
              x2={indicatorX}
              y2={chartHeight - paddingBottom}
              stroke="#06d6a0"
              strokeWidth="2"
              strokeDasharray="5,3"
              opacity="0.7"
            />
            <line
              x1={paddingLeft}
              y1={indicatorY}
              x2={indicatorX}
              y2={indicatorY}
              stroke="#06d6a0"
              strokeWidth="2"
              strokeDasharray="5,3"
              opacity="0.7"
            />
            <circle
              cx={indicatorX}
              cy={indicatorY}
              r="12"
              fill="#06d6a0"
              stroke="white"
              strokeWidth="3"
              filter="url(#strongGlow)"
              className="animate-pulse"
            />
            <rect
              x={indicatorX + 15}
              y={indicatorY - 35}
              width="100"
              height="30"
              rx="6"
              fill="rgba(10, 14, 39, 0.9)"
              stroke="#06d6a0"
              strokeWidth="1"
            />
            <text
              x={indicatorX + 65}
              y={indicatorY - 16}
              textAnchor="middle"
              fill="#06d6a0"
              fontSize="14"
              fontWeight="bold"
            >
              {currentTemp.toFixed(0)}°C
            </text>
          </g>

          <text
            x={chartWidth / 2}
            y={chartHeight - 5}
            textAnchor="middle"
            fill="rgba(255,255,255,0.6)"
            fontSize="12"
          >
            温度 (°C)
          </text>
          <text
            x={15}
            y={chartHeight / 2}
            textAnchor="middle"
            fill="rgba(255,255,255,0.6)"
            fontSize="12"
            transform={`rotate(-90, 15, ${chartHeight / 2})`}
          >
            高度 (km)
          </text>
        </svg>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="bg-space-700/50 rounded-xl p-3 border border-white/10">
          <p className="text-xs text-white/60 mb-1">当前高度</p>
          <p className="font-display text-xl font-bold text-white">
            {currentAltitude.toFixed(1)} km
          </p>
        </div>
        <div className="bg-space-700/50 rounded-xl p-3 border border-white/10">
          <p className="text-xs text-white/60 mb-1">当前温度</p>
          <p className="font-display text-xl font-bold text-temp-curve">
            {currentTemp.toFixed(0)} °C
          </p>
        </div>
      </div>

      {currentLayer && (
        <div
          className="mt-4 p-4 rounded-xl border"
          style={{
            backgroundColor: `${currentLayer.color.start}11`,
            borderColor: `${currentLayer.color.start}33`,
          }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: currentLayer.color.start }}
            />
            <div>
              <p className="font-display font-bold" style={{ color: currentLayer.color.start }}>
                {currentLayer.name} ({currentLayer.nameEn})
              </p>
              <p className="text-xs text-white/60">
                {currentLayer.altitudeRange[0]} - {currentLayer.altitudeRange[1]} km
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
