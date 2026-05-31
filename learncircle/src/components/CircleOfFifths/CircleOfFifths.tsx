import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMusicStore } from '../../store/musicStore';
import { keySignatures } from '../../data/keySignatures';
import { KeySignature } from '../../types';

const CircleOfFifths = () => {
  const { rotation, currentKey, viewMode, isAnimating, rotateToKey } = useMusicStore();
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartAngle, setDragStartAngle] = useState(0);
  const [dragStartRotation, setDragStartRotation] = useState(0);
  const [hoveredKey, setHoveredKey] = useState<KeySignature | null>(null);

  const centerX = 300;
  const centerY = 300;
  const outerRadius = 260;
  const innerRadius = 180;
  const nodeRadius = 28;

  const getAngleFromEvent = useCallback((clientX: number, clientY: number): number => {
    if (!svgRef.current) return 0;
    const rect = svgRef.current.getBoundingClientRect();
    const x = clientX - rect.left - rect.width / 2;
    const y = clientY - rect.top - rect.height / 2;
    return Math.atan2(y, x) * (180 / Math.PI);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (isAnimating) return;
    setIsDragging(true);
    setDragStartAngle(getAngleFromEvent(e.clientX, e.clientY));
    setDragStartRotation(rotation);
  }, [isAnimating, rotation, getAngleFromEvent]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || isAnimating) return;
    const currentAngle = getAngleFromEvent(e.clientX, e.clientY);
    const deltaAngle = currentAngle - dragStartAngle;
    const newRotation = dragStartRotation + deltaAngle;
    useMusicStore.getState().setRotation(newRotation);
  }, [isDragging, isAnimating, dragStartAngle, dragStartRotation, getAngleFromEvent]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const currentRotation = useMusicStore.getState().rotation;
    const normalizedRot = ((currentRotation % 360) + 360) % 360;
    
    let closestKey = keySignatures[0];
    let minDistance = Infinity;
    
    keySignatures.forEach((key) => {
      const keyPos = key.position % 360;
      let distance = Math.abs(keyPos - normalizedRot);
      if (distance > 180) distance = 360 - distance;
      if (distance < minDistance) {
        minDistance = distance;
        closestKey = key;
      }
    });
    
    rotateToKey(closestKey);
  }, [isDragging, rotateToKey]);

  const handleNodeClick = (key: KeySignature) => {
    if (isAnimating) return;
    rotateToKey(key);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isAnimating) return;
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStartAngle(getAngleFromEvent(touch.clientX, touch.clientY));
    setDragStartRotation(rotation);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || isAnimating) return;
    const touch = e.touches[0];
    const currentAngle = getAngleFromEvent(touch.clientX, touch.clientY);
    const deltaAngle = currentAngle - dragStartAngle;
    const newRotation = dragStartRotation + deltaAngle;
    useMusicStore.getState().setRotation(newRotation);
  };

  const handleTouchEnd = () => {
    handleMouseUp();
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (isDragging) {
        handleMouseUp();
      }
    };
    
    window.addEventListener('mouseup', handleGlobalMouseUp);
    window.addEventListener('touchend', handleGlobalMouseUp);
    
    return () => {
      window.removeEventListener('mouseup', handleGlobalMouseUp);
      window.removeEventListener('touchend', handleGlobalMouseUp);
    };
  }, [isDragging, handleMouseUp]);

  const getNodePosition = (angle: number, radius: number) => {
    const rad = (angle - 90) * (Math.PI / 180);
    return {
      x: centerX + radius * Math.cos(rad),
      y: centerY + radius * Math.sin(rad),
    };
  };

  const renderBackgroundRings = () => {
    const rings = [
      { r: outerRadius + 20, stroke: 'rgba(212, 175, 55, 0.1)', strokeWidth: 1 },
      { r: outerRadius, stroke: 'rgba(212, 175, 55, 0.2)', strokeWidth: 2 },
      { r: innerRadius, stroke: 'rgba(212, 175, 55, 0.15)', strokeWidth: 1 },
      { r: 120, stroke: 'rgba(212, 175, 55, 0.1)', strokeWidth: 1 },
      { r: 60, stroke: 'rgba(212, 175, 55, 0.2)', strokeWidth: 2 },
    ];

    return rings.map((ring, i) => (
      <circle
        key={i}
        cx={centerX}
        cy={centerY}
        r={ring.r}
        fill="none"
        stroke={ring.stroke}
        strokeWidth={ring.strokeWidth}
      />
    ));
  };

  const renderSegments = () => {
    return keySignatures.map((key) => {
      const startAngle = key.position - 15;
      const endAngle = key.position + 15;
      
      const startRad = (startAngle - 90) * (Math.PI / 180);
      const endRad = (endAngle - 90) * (Math.PI / 180);
      
      const x1 = centerX + innerRadius * Math.cos(startRad);
      const y1 = centerY + innerRadius * Math.sin(startRad);
      const x2 = centerX + outerRadius * Math.cos(startRad);
      const y2 = centerY + outerRadius * Math.sin(startRad);
      const x3 = centerX + outerRadius * Math.cos(endRad);
      const y3 = centerY + outerRadius * Math.sin(endRad);
      const x4 = centerX + innerRadius * Math.cos(endRad);
      const y4 = centerY + innerRadius * Math.sin(endRad);

      const isSelected = currentKey.id === key.id;
      const isHovered = hoveredKey?.id === key.id;

      return (
        <path
          key={`segment-${key.id}`}
          d={`M ${x1} ${y1} L ${x2} ${y2} A ${outerRadius} ${outerRadius} 0 0 1 ${x3} ${y3} L ${x4} ${y4} A ${innerRadius} ${innerRadius} 0 0 0 ${x1} ${y1}`}
          fill={isSelected ? `${key.color}30` : isHovered ? `${key.color}15` : 'transparent'}
          stroke={isSelected ? key.color : 'rgba(255, 255, 255, 0.05)'}
          strokeWidth={isSelected ? 2 : 1}
          className="transition-all duration-300 cursor-pointer"
          onClick={() => handleNodeClick(key)}
          onMouseEnter={() => setHoveredKey(key)}
          onMouseLeave={() => setHoveredKey(null)}
        />
      );
    });
  };

  const renderMajorNodes = () => {
    return keySignatures.map((key) => {
      const pos = getNodePosition(key.position, outerRadius - 40);
      const isSelected = currentKey.id === key.id;
      const isHovered = hoveredKey?.id === key.id;

      return (
        <g
          key={`major-${key.id}`}
          className={`circle-node ${isSelected ? 'selected' : ''}`}
          onClick={() => handleNodeClick(key)}
          onMouseEnter={() => setHoveredKey(key)}
          onMouseLeave={() => setHoveredKey(null)}
        >
          <AnimatePresence>
            {(isSelected || isHovered) && (
              <motion.circle
                initial={{ r: nodeRadius, opacity: 0 }}
                animate={{ r: nodeRadius + 10, opacity: 0.5 }}
                exit={{ r: nodeRadius, opacity: 0 }}
                transition={{ duration: 0.3 }}
                cx={pos.x}
                cy={pos.y}
                fill="none"
                stroke={key.color}
                strokeWidth={2}
              />
            )}
          </AnimatePresence>
          
          <circle
            cx={pos.x}
            cy={pos.y}
            r={isSelected || isHovered ? nodeRadius + 4 : nodeRadius}
            fill={isSelected ? key.color : `${key.color}80`}
            stroke={isSelected ? '#ffd700' : key.color}
            strokeWidth={isSelected ? 3 : 2}
            className="transition-all duration-300"
            style={{
              filter: isSelected ? `drop-shadow(0 0 15px ${key.color})` : 'none',
            }}
          />
          
          <text
            x={pos.x}
            y={pos.y + 4}
            textAnchor="middle"
            fill={isSelected ? '#fff' : '#fff'}
            fontSize="14"
            fontWeight="bold"
            className="pointer-events-none select-none"
          >
            {key.major.replace('大调', '')}
          </text>
        </g>
      );
    });
  };

  const renderMinorNodes = () => {
    return keySignatures.map((key) => {
      const pos = getNodePosition(key.position, innerRadius + 40);
      const isSelected = currentKey.id === key.id;
      const isHovered = hoveredKey?.id === key.id;

      return (
        <g
          key={`minor-${key.id}`}
          className={`circle-node ${isSelected ? 'selected' : ''}`}
          onClick={() => handleNodeClick(key)}
          onMouseEnter={() => setHoveredKey(key)}
          onMouseLeave={() => setHoveredKey(null)}
        >
          <circle
            cx={pos.x}
            cy={pos.y}
            r={isSelected || isHovered ? 20 : 16}
            fill={isSelected ? `${key.color}60` : 'rgba(255, 255, 255, 0.1)'}
            stroke={isSelected ? '#ffd700' : key.color}
            strokeWidth={isSelected ? 2 : 1}
            className="transition-all duration-300"
          />
          
          <text
            x={pos.x}
            y={pos.y + 3}
            textAnchor="middle"
            fill="#fff"
            fontSize="11"
            fontWeight="500"
            className="pointer-events-none select-none"
          >
            {key.minor.replace('小调', '')}
          </text>
        </g>
      );
    });
  };

  const renderCenter = () => {
    return (
      <g>
        <circle
          cx={centerX}
          cy={centerY}
          r={50}
          fill="url(#centerGradient)"
          stroke="rgba(212, 175, 55, 0.5)"
          strokeWidth={2}
        />
        
        <text
          x={centerX}
          y={centerY - 12}
          textAnchor="middle"
          className="fill-warm-gold font-display font-bold select-none"
          fontSize="16"
        >
          {currentKey.major}
        </text>
        
        <text
          x={centerX}
          y={centerY + 12}
          textAnchor="middle"
          className="fill-white/70 select-none"
          fontSize="12"
        >
          {currentKey.minor}
        </text>
        
        <text
          x={centerX}
          y={centerY + 30}
          textAnchor="middle"
          className="fill-white/50 select-none"
          fontSize="10"
        >
          {currentKey.sharps > 0 ? `${currentKey.sharps}个升号` : currentKey.flats > 0 ? `${currentKey.flats}个降号` : '无升降号'}
        </text>
      </g>
    );
  };

  const renderScaleNotes = () => {
    return currentKey.scale.map((note, index) => {
      const angle = currentKey.position - 60 + index * 20;
      const pos = getNodePosition(angle, 90);
      
      return (
        <motion.g
          key={`note-${index}`}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: index * 0.05, duration: 0.3 }}
        >
          <circle
            cx={pos.x}
            cy={pos.y}
            r={12}
            fill="rgba(212, 175, 55, 0.2)"
            stroke="rgba(212, 175, 55, 0.5)"
            strokeWidth={1}
          />
          <text
            x={pos.x}
            y={pos.y + 4}
            textAnchor="middle"
            className="fill-white select-none"
            fontSize="10"
          >
            {note}
          </text>
        </motion.g>
      );
    });
  };

  return (
    <div className="circle-container w-full max-w-[600px] mx-auto">
      <div className="relative">
        <motion.div
          className="ambient-glow"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
        
        <svg
          ref={svgRef}
          viewBox="0 0 600 600"
          className="w-full h-auto cursor-grab active:cursor-grabbing"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <defs>
            <radialGradient id="centerGradient">
              <stop offset="0%" stopColor="rgba(212, 175, 55, 0.3)" />
              <stop offset="100%" stopColor="rgba(212, 175, 55, 0.05)" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {renderBackgroundRings()}

          <g className="circle-rotate" style={{ transform: `rotate(${rotation}deg)`, transformOrigin: `${centerX}px ${centerY}px` }}>
            {renderSegments()}
            {viewMode !== 'minor' && renderMajorNodes()}
            {viewMode !== 'major' && renderMinorNodes()}
          </g>

          {renderScaleNotes()}
          {renderCenter()}
        </svg>

        <div className="flex justify-center gap-4 mt-4 text-sm text-white/60">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-warm-gold/80" />
            <span>大调</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full border-2 border-warm-gold/80 bg-white/10" />
            <span>小调</span>
          </div>
        </div>

        <p className="text-center text-white/40 text-sm mt-2">
          拖拽旋转圆盘或点击节点选择调式
        </p>
      </div>
    </div>
  );
};

export default CircleOfFifths;
