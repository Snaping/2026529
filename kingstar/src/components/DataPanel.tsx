import { AnimationState } from '../types';
import { COLORS, VISUAL_SCALE, ASTRONOMICAL_CONSTANTS } from '../data/constants';

interface DataPanelProps {
  animationState: AnimationState;
}

export const DataPanel = ({ animationState }: DataPanelProps) => {
  const venusAngle = (animationState.venus.angle * 180) / Math.PI;
  const earthAngle = (animationState.earth.angle * 180) / Math.PI;
  const venusDist = Math.sqrt(animationState.venus.x ** 2 + animationState.venus.y ** 2);
  const earthDist = Math.sqrt(animationState.earth.x ** 2 + animationState.earth.y ** 2);

  return (
    <div
      className="absolute top-4 left-4 p-4 rounded-xl backdrop-blur-lg w-64"
      style={{
        background: COLORS.card,
        border: `1px solid ${COLORS.cardBorder}`,
      }}
    >
      <h3
        className="text-sm font-bold mb-3 pb-2 border-b"
        style={{ color: COLORS.accentGold, borderColor: COLORS.cardBorder }}
      >
        实时数据监测
      </h3>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-400">金星轨道角</span>
          <span className="text-xs font-mono" style={{ color: COLORS.accentOrange }}>
            {venusAngle.toFixed(1)}°
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-400">地球轨道角</span>
          <span className="text-xs font-mono" style={{ color: COLORS.accentBlue }}>
            {earthAngle.toFixed(1)}°
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-400">金星轨道半径</span>
          <span className="text-xs font-mono text-white">
            {(venusDist / VISUAL_SCALE.VENUS_ORBIT_SCALE).toFixed(2)} AU
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-xs text-gray-400">地球轨道半径</span>
          <span className="text-xs font-mono text-white">
            {(earthDist / VISUAL_SCALE.EARTH_ORBIT_SCALE).toFixed(2)} AU
          </span>
        </div>

        <div
          className="mt-3 pt-3 border-t"
          style={{ borderColor: COLORS.cardBorder }}
        >
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-gray-400">凌日状态</span>
            <span
              className="text-xs font-bold px-2 py-0.5 rounded-full"
              style={{
                background: animationState.transit.isTransiting
                  ? 'rgba(52, 211, 153, 0.2)'
                  : 'rgba(239, 68, 68, 0.2)',
                color: animationState.transit.isTransiting ? '#34d399' : '#ef4444',
              }}
            >
              {animationState.transit.isTransiting ? '进行中' : '未进行'}
            </span>
          </div>

          {animationState.transit.isTransiting && (
            <div className="space-y-2 mt-2">
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-400">投影位置 X</span>
                <span className="text-xs font-mono" style={{ color: COLORS.trajectory }}>
                  {(animationState.transit.shadowX / animationState.sun.radius).toFixed(2)} R☉
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-400">投影位置 Y</span>
                <span className="text-xs font-mono" style={{ color: COLORS.trajectory }}>
                  {(animationState.transit.shadowY / animationState.sun.radius).toFixed(2)} R☉
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-gray-400">投影相对大小</span>
                <span className="text-xs font-mono text-white">
                  {((animationState.transit.shadowSize / animationState.sun.radius) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          )}
        </div>

        <div
          className="mt-3 pt-3 border-t text-xs text-gray-500"
          style={{ borderColor: COLORS.cardBorder }}
        >
          <p>实际数据比例说明：</p>
          <p className="mt-1">金星轨道: {ASTRONOMICAL_CONSTANTS.VENUS_ORBIT_RADIUS.toLocaleString()} km</p>
          <p>地球轨道: {ASTRONOMICAL_CONSTANTS.EARTH_ORBIT_RADIUS.toLocaleString()} km</p>
        </div>
      </div>
    </div>
  );
};
