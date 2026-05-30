import { useRef, useEffect, useCallback } from 'react';
import type { MechanismState, DisplayOptions, CollisionResult } from '../../kinematics/types';
import { ROD_COLORS, ROD_WIDTH } from '../../kinematics/types';
import {
  drawGrid,
  drawRod,
  drawJoint,
  drawTrace,
  drawVector,
  drawAngleMarker,
  drawCollisionMarker,
  worldToScreen,
} from '../../utils/canvas';
import type { Point } from '../../kinematics/types';

interface SimulationCanvasProps {
  state: MechanismState;
  displayOptions: DisplayOptions;
  collisions: CollisionResult[];
  hasCollision: boolean;
  width?: number;
  height?: number;
  scale?: number;
}

export default function SimulationCanvas({
  state,
  displayOptions,
  collisions,
  hasCollision,
  width = 800,
  height = 600,
  scale = 1,
}: SimulationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationTimeRef = useRef<number>(0);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const origin: Point = { x: width / 2, y: height / 2 };
    const { positions, angles, velocities, tracePoints, tracePoint, isValid } = state;

    if (displayOptions.showGrid) {
      drawGrid(ctx, width, height, 50, origin);
    }

    if (!isValid) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.1)';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#EF4444';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('参数无效，请调整杆长', width / 2, height / 2);
      return;
    }

    const screenA = worldToScreen(positions.A, origin, scale);
    const screenB = worldToScreen(positions.B, origin, scale);
    const screenC = worldToScreen(positions.C, origin, scale);
    const screenD = worldToScreen(positions.D, origin, scale);
    const screenTrace = worldToScreen(tracePoint, origin, scale);

    const collisionRods = new Set<string>();
    collisions.forEach(c => {
      collisionRods.add(c.rod1);
      collisionRods.add(c.rod2);
    });

    const rodColors = {
      crank: ROD_COLORS.crank,
      coupler: ROD_COLORS.coupler,
      rocker: ROD_COLORS.rocker,
      frame: ROD_COLORS.frame,
    };

    if (displayOptions.showTrace) {
      const screenTracePoints = tracePoints.map(p => worldToScreen(p, origin, scale));
      drawTrace(ctx, screenTracePoints, ROD_COLORS.trace);
    }

    drawRod(
      ctx, screenA, screenD, rodColors.frame, ROD_WIDTH,
      hasCollision && collisionRods.has('frame')
    );

    drawRod(
      ctx, screenA, screenB, rodColors.crank, ROD_WIDTH,
      hasCollision && collisionRods.has('crank')
    );

    drawRod(
      ctx, screenB, screenC, rodColors.coupler, ROD_WIDTH,
      hasCollision && collisionRods.has('coupler')
    );

    drawRod(
      ctx, screenC, screenD, rodColors.rocker, ROD_WIDTH,
      hasCollision && collisionRods.has('rocker')
    );

    if (displayOptions.showAngleMarkers) {
      drawAngleMarker(ctx, screenA, 0, angles.theta2, 25, 'rgba(6, 182, 212, 0.6)');
      drawAngleMarker(ctx, screenB, angles.theta2 + Math.PI, angles.theta3, 25, 'rgba(16, 185, 129, 0.6)');
      drawAngleMarker(ctx, screenD, Math.PI, angles.theta4, 25, 'rgba(139, 92, 246, 0.6)');
    }

    if (displayOptions.showLabels) {
      const velocityScale = 10;
      if (displayOptions.showVelocity) {
        const velB: Point = {
          x: -velocities.omega2 * (positions.B.y - positions.A.y),
          y: velocities.omega2 * (positions.B.x - positions.A.x),
        };
        const screenVelB = worldToScreen(
          { x: positions.B.x + velB.x / velocityScale, y: positions.B.y + velB.y / velocityScale },
          origin,
          scale
        );
        drawVector(
          ctx, screenB,
          { x: screenVelB.x - screenB.x, y: screenVelB.y - screenB.y },
          '#FBBF24', 1, 'v_B'
        );

        const velC: Point = {
          x: -velocities.omega4 * (positions.C.y - positions.D.y),
          y: velocities.omega4 * (positions.C.x - positions.D.x),
        };
        const screenVelC = worldToScreen(
          { x: positions.C.x + velC.x / velocityScale, y: positions.C.y + velC.y / velocityScale },
          origin,
          scale
        );
        drawVector(
          ctx, screenC,
          { x: screenVelC.x - screenC.x, y: screenVelC.y - screenC.y },
          '#FBBF24', 1, 'v_C'
        );
      }

      if (displayOptions.showAcceleration) {
        const accelScale = 50;
        const accelB: Point = {
          x: -velocities.omega2 * velocities.omega2 * (positions.B.x - positions.A.x),
          y: -velocities.omega2 * velocities.omega2 * (positions.B.y - positions.A.y),
        };
        const screenAccelB = worldToScreen(
          { x: positions.B.x + accelB.x / accelScale, y: positions.B.y + accelB.y / accelScale },
          origin,
          scale
        );
        drawVector(
          ctx, screenB,
          { x: screenAccelB.x - screenB.x, y: screenAccelB.y - screenB.y },
          '#EF4444', 1, 'a_B'
        );
      }
    }

    drawJoint(ctx, screenA, 'A', 10, displayOptions.showLabels);
    drawJoint(ctx, screenB, 'B', 10, displayOptions.showLabels);
    drawJoint(ctx, screenC, 'C', 10, displayOptions.showLabels);
    drawJoint(ctx, screenD, 'D', 10, displayOptions.showLabels);

    if (displayOptions.showTrace) {
      ctx.beginPath();
      ctx.arc(screenTrace.x, screenTrace.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = ROD_COLORS.trace;
      ctx.shadowColor = ROD_COLORS.trace;
      ctx.shadowBlur = 15;
      ctx.fill();
      ctx.shadowBlur = 0;

      if (displayOptions.showLabels) {
        ctx.fillStyle = '#E2E8F0';
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('P', screenTrace.x, screenTrace.y - 15);
      }
    }

    if (displayOptions.showCollision && hasCollision) {
      animationTimeRef.current += 0.016;
      collisions.forEach(collision => {
        if (collision.intersectionPoint) {
          const screenPoint = worldToScreen(collision.intersectionPoint, origin, scale);
          drawCollisionMarker(ctx, screenPoint, animationTimeRef.current);
        }
      });
    }
  }, [state, displayOptions, collisions, hasCollision, width, height, scale]);

  useEffect(() => {
    render();
  }, [render]);

  useEffect(() => {
    let animationId: number;
    
    const animate = () => {
      render();
      animationId = requestAnimationFrame(animate);
    };
    
    if (state.isPlaying) {
      animationId = requestAnimationFrame(animate);
    } else {
      render();
    }
    
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [state.isPlaying, render]);

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden glass-card">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full h-full"
      />
      {hasCollision && displayOptions.showCollision && (
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-red-500/90 text-white px-4 py-2 rounded-lg font-medium text-sm animate-pulse">
          ⚠️ 检测到运动干涉！
        </div>
      )}
    </div>
  );
}
