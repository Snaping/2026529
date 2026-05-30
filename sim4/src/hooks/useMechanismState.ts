import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import type {
  MechanismParams,
  MechanismState,
  DisplayOptions,
  MechanismType,
  CollisionResult,
  MotionDataPoint,
  Point,
} from '../kinematics/types';
import { PRESETS, MAX_TRACE_POINTS } from '../kinematics/types';
import {
  calculateJointPositions,
  calculateVelocities,
  calculateAccelerations,
  calculateTracePoint,
} from '../kinematics/fourBar';
import { checkGrashof, validateTriangleInequality } from '../kinematics/grashof';
import { detectCollisions } from '../analysis/collision';
import { downsampleTrajectory } from '../analysis/trajectory';
import { generateMotionData } from '../analysis/motionData';
import { normalizeAngle } from '../utils/math';

interface UseMechanismStateReturn {
  params: MechanismParams;
  state: MechanismState;
  displayOptions: DisplayOptions;
  mechanismType: MechanismType;
  isParamsValid: boolean;
  validationMessage: string;
  collisions: CollisionResult[];
  motionData: MotionDataPoint[];
  hasCollision: boolean;
  setParams: (params: Partial<MechanismParams>) => void;
  setDisplayOptions: (options: Partial<DisplayOptions>) => void;
  setMechanismType: (type: MechanismType) => void;
  updateState: (deltaTime: number) => void;
  reset: () => void;
  clearTrace: () => void;
  regenerateMotionData: () => void;
}

export function useMechanismState(
  initialType: MechanismType = 'crank-rocker'
): UseMechanismStateReturn {
  const [params, setParamsState] = useState<MechanismParams>(PRESETS[initialType]);
  const [displayOptions, setDisplayOptionsState] = useState<DisplayOptions>({
    showGrid: true,
    showTrace: true,
    showVelocity: false,
    showAcceleration: false,
    showCollision: true,
    showLabels: true,
    showAngleMarkers: false,
  });
  const [mechanismType, setMechanismTypeState] = useState<MechanismType>(initialType);
  const [theta2, setTheta2] = useState<number>(0);
  const [tracePoints, setTracePoints] = useState<Point[]>([]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [motionData, setMotionData] = useState<MotionDataPoint[]>([]);
  
  const tracePointsRef = useRef<Point[]>([]);

  const grashofResult = useMemo(() => {
    return checkGrashof(params.r1, params.r2, params.r3, params.r4);
  }, [params.r1, params.r2, params.r3, params.r4]);

  const validationResult = useMemo(() => {
    return validateTriangleInequality(params.r1, params.r2, params.r3, params.r4);
  }, [params.r1, params.r2, params.r3, params.r4]);

  const isParamsValid = useMemo(() => {
    return validationResult.valid && grashofResult.mechanismType !== 'invalid';
  }, [validationResult.valid, grashofResult.mechanismType]);

  const calculationResult = useMemo(() => {
    if (!isParamsValid) {
      return null;
    }
    return calculateJointPositions(params, theta2);
  }, [params, theta2, isParamsValid]);

  const velocities = useMemo(() => {
    if (!calculationResult?.valid) return { omega2: params.omega2, omega3: 0, omega4: 0 };
    return calculateVelocities(params, calculationResult.angles);
  }, [params, calculationResult]);

  const accelerations = useMemo(() => {
    if (!calculationResult?.valid) return { alpha2: params.alpha2, alpha3: 0, alpha4: 0 };
    return calculateAccelerations(params, calculationResult.angles, velocities);
  }, [params, calculationResult, velocities]);

  const tracePoint = useMemo(() => {
    if (!calculationResult?.valid) return { x: 0, y: 0 };
    return calculateTracePoint(
      calculationResult.positions.B,
      calculationResult.positions.C,
      params.tracePointRatio
    );
  }, [calculationResult, params.tracePointRatio]);

  const collisions = useMemo(() => {
    if (!calculationResult?.valid || !displayOptions.showCollision) return [];
    return detectCollisions(calculationResult.positions);
  }, [calculationResult, displayOptions.showCollision]);

  const hasCollision = useMemo(() => {
    return collisions.length > 0;
  }, [collisions]);

  const state: MechanismState = useMemo(() => ({
    positions: calculationResult?.positions || {
      A: { x: 0, y: 0 },
      B: { x: 0, y: 0 },
      C: { x: 0, y: 0 },
      D: { x: params.r1, y: 0 },
    },
    angles: calculationResult?.angles || { theta2, theta3: 0, theta4: 0 },
    velocities,
    accelerations,
    tracePoint,
    tracePoints,
    isPlaying,
    isValid: isParamsValid,
  }), [calculationResult, theta2, velocities, accelerations, tracePoint, tracePoints, isPlaying, isParamsValid, params.r1]);

  const setParams = useCallback((newParams: Partial<MechanismParams>) => {
    setParamsState(prev => {
      const updated = { ...prev, ...newParams };
      const newGrashof = checkGrashof(updated.r1, updated.r2, updated.r3, updated.r4);
      if (newGrashof.mechanismType === 'invalid') {
        setIsPlaying(false);
      }
      return updated;
    });
    setTracePoints([]);
    tracePointsRef.current = [];
  }, []);

  const setDisplayOptions = useCallback((options: Partial<DisplayOptions>) => {
    setDisplayOptionsState(prev => ({ ...prev, ...options }));
  }, []);

  const setMechanismType = useCallback((type: MechanismType) => {
    setMechanismTypeState(type);
    if (type !== 'invalid' && PRESETS[type]) {
      setParamsState(PRESETS[type]);
      setTheta2(0);
      setTracePoints([]);
      tracePointsRef.current = [];
      setIsPlaying(false);
    }
  }, []);

  const updateState = useCallback((deltaTime: number) => {
    if (!isParamsValid || !isPlaying) return;

    const newTheta2 = normalizeAngle(theta2 + params.omega2 * deltaTime);
    setTheta2(newTheta2);

    if (displayOptions.showTrace && calculationResult?.valid) {
      const newPoint = calculateTracePoint(
        calculationResult.positions.B,
        calculationResult.positions.C,
        params.tracePointRatio
      );
      
      const newPoints = [...tracePointsRef.current, newPoint];
      const downsampled = downsampleTrajectory(newPoints, MAX_TRACE_POINTS);
      tracePointsRef.current = downsampled;
      setTracePoints(downsampled);
    }
  }, [isParamsValid, isPlaying, theta2, params.omega2, params.tracePointRatio, displayOptions.showTrace, calculationResult]);

  const reset = useCallback(() => {
    setTheta2(0);
    setTracePoints([]);
    tracePointsRef.current = [];
    setIsPlaying(false);
  }, []);

  const clearTrace = useCallback(() => {
    setTracePoints([]);
    tracePointsRef.current = [];
  }, []);

  const regenerateMotionData = useCallback(() => {
    if (isParamsValid) {
      const data = generateMotionData(params, 360);
      setMotionData(data);
    }
  }, [params, isParamsValid]);

  useEffect(() => {
    if (isParamsValid) {
      regenerateMotionData();
    } else {
      setMotionData([]);
    }
  }, [params, isParamsValid, regenerateMotionData]);

  useEffect(() => {
    if (grashofResult.mechanismType !== 'invalid' && grashofResult.mechanismType !== mechanismType) {
      setMechanismTypeState(grashofResult.mechanismType);
    }
  }, [grashofResult.mechanismType, mechanismType]);

  return {
    params,
    state,
    displayOptions,
    mechanismType,
    isParamsValid,
    validationMessage: validationResult.message,
    collisions,
    motionData,
    hasCollision,
    setParams,
    setDisplayOptions,
    setMechanismType,
    updateState,
    reset,
    clearTrace,
    regenerateMotionData,
  };
}

export default useMechanismState;
