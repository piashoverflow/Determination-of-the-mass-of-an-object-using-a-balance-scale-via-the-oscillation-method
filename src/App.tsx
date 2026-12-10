import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, X, AlertTriangle, Info, FlaskConical, ClipboardList } from 'lucide-react';
import {
  AnalyticalBalanceSVG,
  BalanceSVGRefs,
} from './components/AnalyticalBalanceSVG';
import { OpticalLoupe, scaleValueToLoupeX } from './components/OpticalLoupe';
import { LiveOscillationCard } from './components/LiveOscillationCard';
import { ReportModule } from './components/ReportModule';
import { ControlPanel } from './components/ControlPanel';
import {
  ExperimentStageId,
  SpotlightPart,
  StageRecord,
  TurningPointEvent,
  TweezerAnimation,
  WorkspaceModule,
} from './types/lab';
import {
  PHYSICS_CONSTANTS,
  SPOTLIGHT_MAP,
  STAGE_ORDER,
  STAGE_PRESETS,
  computeBalanceEquilibrium,
  computeTrueMass,
  createInitialStageRecords,
} from './data/experimentData';

const CX = 410;
const PIVOT_Y_ARRESTED = 168;
const PIVOT_Y_LIFTED = 158;
const BEAM_HALF_SPAN = 198;
const TOTAL_PEAKS_TO_RECORD = PHYSICS_CONSTANTS.READINGS_PER_SIDE * 2; // 3 Left + 3 Right = 6

interface PhysicsEngineState {
  liftProgress: number;
  targetLift: number;
  scaleValue: number;
  equilibrium: number;
  isOverloaded: boolean;
  overloadSide: 'left' | 'right' | null;
  oscActive: boolean;
  oscElapsed: number;
  oscAmplitude: number;
  prevVelocity: number;
  nextExpectedSide: 'left' | 'right';
  recordedLeftCount: number;
  recordedRightCount: number;
  recordingStageId: ExperimentStageId | null;
  liftBlendStartScale: number;
  overloadBounceT: number;
}

function inferMatchingStage(
  hasObject: boolean,
  hasMainWeight: boolean,
  hasRiderWeight: boolean
): ExperimentStageId | null {
  if (!hasObject && !hasMainWeight && !hasRiderWeight) return 'stage1';
  if (hasObject && hasMainWeight && !hasRiderWeight) return 'stage2';
  if (hasObject && hasMainWeight && hasRiderWeight) return 'stage3';
  return null;
}

export default function App() {
  // Interactive Laboratory State
  const [activeModule, setActiveModule] = useState<WorkspaceModule>('simulation');
  const [hasObject, setHasObject] = useState(false);
  const [hasMainWeight, setHasMainWeight] = useState(false);
  const [hasRiderWeight, setHasRiderWeight] = useState(false);
  const [isKnobOn, setIsKnobOn] = useState(false);
  const [spotlight, setSpotlight] = useState<SpotlightPart>('all');
  const [activeStage, setActiveStage] = useState<ExperimentStageId | null>('stage1');
  const [stageRecords, setStageRecords] = useState<Record<ExperimentStageId, StageRecord>>(
    createInitialStageRecords
  );
  const [turningPoints, setTurningPoints] = useState<TurningPointEvent[]>([]);
  const [latestFlashId, setLatestFlashId] = useState<number | null>(null);
  const [tweezer, setTweezer] = useState<TweezerAnimation | null>(null);
  const [stageMessage, setStageMessage] = useState<string>(
    'বাম পাশ থেকে ধাপ ১, ২ ও ৩ নির্বাচন করুন অথবা হাতল ঘুরিয়ে ধীরে ধীরে দোলন পর্যবেক্ষণ করুন।'
  );

  // Refs for locked 60fps direct SVG & loupe DOM updates
  const beamGroupRef = useRef<SVGGElement | null>(null);
  const pointerGroupRef = useRef<SVGGElement | null>(null);
  const leftPanGroupRef = useRef<SVGGElement | null>(null);
  const rightPanGroupRef = useRef<SVGGElement | null>(null);
  const arrestmentLiftGroupRef = useRef<SVGGElement | null>(null);
  const panStopsGroupRef = useRef<SVGGElement | null>(null);
  const knobWheelGroupRef = useRef<SVGGElement | null>(null);
  const loupeNeedleRef = useRef<SVGGElement | null>(null);
  const liveReadingTextRef = useRef<HTMLSpanElement | null>(null);

  const svgRefs: BalanceSVGRefs = useMemo(
    () => ({
      beamGroup: beamGroupRef,
      pointerGroup: pointerGroupRef,
      leftPanGroup: leftPanGroupRef,
      rightPanGroup: rightPanGroupRef,
      arrestmentLiftGroup: arrestmentLiftGroupRef,
      panStopsGroup: panStopsGroupRef,
      knobWheelGroup: knobWheelGroupRef,
    }),
    []
  );

  const turningPointIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);
  const flashTimerRef = useRef<number | null>(null);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const balanceMetrics = useMemo(
    () => computeBalanceEquilibrium(hasObject, hasMainWeight, hasRiderWeight),
    [hasObject, hasMainWeight, hasRiderWeight]
  );

  const physicsRef = useRef<PhysicsEngineState>({
    liftProgress: 0,
    targetLift: 0,
    scaleValue: PHYSICS_CONSTANTS.SCALE_CENTER,
    equilibrium: PHYSICS_CONSTANTS.EMPTY_RESTING_POINT,
    isOverloaded: false,
    overloadSide: null,
    oscActive: false,
    oscElapsed: 0,
    oscAmplitude: STAGE_PRESETS.stage1.initialAmplitude,
    prevVelocity: 0,
    nextExpectedSide: 'left',
    recordedLeftCount: 0,
    recordedRightCount: 0,
    recordingStageId: 'stage1',
    liftBlendStartScale: PHYSICS_CONSTANTS.SCALE_CENTER,
    overloadBounceT: 0,
  });

  const applyVisualTransforms = useCallback((scaleValue: number, liftProgress: number) => {
    const clampedScale = Math.max(0, Math.min(20, scaleValue));
    const easeLift = liftProgress * liftProgress * (3 - 2 * liftProgress);
    const pivotY = PIVOT_Y_ARRESTED - (PIVOT_Y_ARRESTED - PIVOT_Y_LIFTED) * easeLift;

    const angleDeg =
      ((clampedScale - 10) / 10) * PHYSICS_CONSTANTS.MAX_BEAM_TILT_DEG * easeLift;
    const angleRad = (angleDeg * Math.PI) / 180;

    if (beamGroupRef.current) {
      beamGroupRef.current.setAttribute(
        'transform',
        `translate(${CX}, ${pivotY.toFixed(2)}) rotate(${angleDeg.toFixed(3)})`
      );
    }

    if (pointerGroupRef.current) {
      pointerGroupRef.current.setAttribute(
        'transform',
        `translate(${CX}, ${pivotY.toFixed(2)}) rotate(${angleDeg.toFixed(3)})`
      );
    }

    const leftX = CX - BEAM_HALF_SPAN * Math.cos(angleRad);
    const leftY = pivotY - BEAM_HALF_SPAN * Math.sin(angleRad);
    const rightX = CX + BEAM_HALF_SPAN * Math.cos(angleRad);
    const rightY = pivotY + BEAM_HALF_SPAN * Math.sin(angleRad);

    if (leftPanGroupRef.current) {
      leftPanGroupRef.current.setAttribute(
        'transform',
        `translate(${leftX.toFixed(2)}, ${leftY.toFixed(2)})`
      );
    }
    if (rightPanGroupRef.current) {
      rightPanGroupRef.current.setAttribute(
        'transform',
        `translate(${rightX.toFixed(2)}, ${rightY.toFixed(2)})`
      );
    }

    if (arrestmentLiftGroupRef.current) {
      const arrestOffset = (1 - easeLift) * 10;
      arrestmentLiftGroupRef.current.setAttribute(
        'transform',
        `translate(0, ${arrestOffset.toFixed(2)})`
      );
    }

    if (panStopsGroupRef.current) {
      const stopDrop = easeLift * 34;
      panStopsGroupRef.current.setAttribute(
        'transform',
        `translate(0, ${stopDrop.toFixed(2)})`
      );
    }

    if (knobWheelGroupRef.current) {
      const knobDeg = easeLift * 90;
      knobWheelGroupRef.current.setAttribute('transform', `rotate(${knobDeg.toFixed(2)})`);
    }

    if (loupeNeedleRef.current) {
      const loupeX = scaleValueToLoupeX(clampedScale);
      loupeNeedleRef.current.setAttribute('transform', `translate(${loupeX.toFixed(2)}, 0)`);
    }

    if (liveReadingTextRef.current) {
      liveReadingTextRef.current.textContent = clampedScale.toFixed(1);
    }
  }, []);

  /**
   * Records each physically detected turning point (3 Left x1,x2,x3 and 3 Right y1,y2,y3)
   * and updates the resting point as soon as all 6 readings complete.
   */
  const recordDetectedTurningPoint = useCallback(
    (side: 'left' | 'right', rawValue: number, stageId: ExperimentStageId | null) => {
      const rounded = Math.round(rawValue);
      const id = turningPointIdRef.current++;

      setTurningPoints((prev) => {
        const sideCount = prev.filter((p) => p.side === side).length + 1;
        const nextEvent: TurningPointEvent = {
          id,
          side,
          index: sideCount,
          rawValue,
          recordedValue: rounded,
          timestamp: performance.now(),
        };
        return [...prev, nextEvent];
      });

      setLatestFlashId(id);
      if (flashTimerRef.current) {
        window.clearTimeout(flashTimerRef.current);
      }
      // Longer flash duration so students clearly observe each captured peak
      flashTimerRef.current = window.setTimeout(() => {
        setLatestFlashId(null);
      }, 1350);

      if (!stageId) return;

      setStageRecords((prev) => {
        const current = prev[stageId];
        const limit = PHYSICS_CONSTANTS.READINGS_PER_SIDE;
        const nextLeft =
          side === 'left' && current.leftReadings.length < limit
            ? [...current.leftReadings, rounded]
            : current.leftReadings;
        const nextRight =
          side === 'right' && current.rightReadings.length < limit
            ? [...current.rightReadings, rounded]
            : current.rightReadings;

        const avgLeft =
          nextLeft.length > 0
            ? nextLeft.reduce((sum, v) => sum + v, 0) / nextLeft.length
            : null;
        const avgRight =
          nextRight.length > 0
            ? nextRight.reduce((sum, v) => sum + v, 0) / nextRight.length
            : null;

        const completed = nextLeft.length === limit && nextRight.length === limit;
        const restingPoint =
          completed && avgLeft !== null && avgRight !== null
            ? (avgLeft + avgRight) / 2
            : null;

        const updatedRecords: Record<ExperimentStageId, StageRecord> = {
          ...prev,
          [stageId]: {
            ...current,
            leftReadings: nextLeft,
            rightReadings: nextRight,
            avgLeft,
            avgRight,
            restingPoint,
            completed,
          },
        };

        if (completed && restingPoint !== null) {
          const sym = STAGE_PRESETS[stageId].symbol;
          const allDone = STAGE_ORDER.every((sid) => updatedRecords[sid].completed);
          if (allDone) {
            const wt = computeTrueMass(
              updatedRecords.stage1.restingPoint,
              updatedRecords.stage2.restingPoint,
              updatedRecords.stage3.restingPoint
            );
            setStageMessage(
              `সকল ধাপ সম্পন্ন! বস্তুর প্রকৃত ভর Wₜ = ${wt ? wt.toFixed(4) : '2.6914'} gm — ‘সম্পূর্ণ ছক, হিসাব ও ফলাফল’ মডিউলে বিস্তারিত দেখুন।`
            );
          } else {
            setStageMessage(
              `${STAGE_PRESETS[stageId].stepNumber} সম্পন্ন: ৩টি বাম ও ৩টি ডান পাঠ থেকে স্থির বিন্দু ${sym} = ${restingPoint.toFixed(1)} নির্ণীত হয়েছে।`
            );
          }
        } else {
          const sideText =
            side === 'left'
              ? `বাম প্রান্তের পাঠ x${nextLeft.length} = ${rounded}`
              : `ডান প্রান্তের পাঠ y${nextRight.length} = ${rounded}`;
          setStageMessage(`${STAGE_PRESETS[stageId].stepNumber}: ${sideText} গৃহীত হয়েছে...`);
        }

        return updatedRecords;
      });
    },
    []
  );

  // Main 60fps Slow Damped Harmonic Oscillation Animation Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const p = physicsRef.current;

      // 1. Smooth Arrestment Lift Transition (0 <-> 1 over ~0.65s)
      if (Math.abs(p.targetLift - p.liftProgress) > 0.001) {
        const liftSpeed = p.targetLift > p.liftProgress ? 1.55 : 2.1;
        if (p.targetLift > p.liftProgress) {
          p.liftProgress = Math.min(1, p.liftProgress + dt * liftSpeed);
        } else {
          p.liftProgress = Math.max(0, p.liftProgress - dt * liftSpeed);
        }

        if (p.targetLift === 1) {
          const t = p.liftProgress * p.liftProgress * (3 - 2 * p.liftProgress);
          p.scaleValue = p.liftBlendStartScale + (p.equilibrium - p.liftBlendStartScale) * t;
          if (p.liftProgress >= 0.999) {
            p.liftProgress = 1;
            p.oscActive = true;
            p.oscElapsed = 0;
            p.prevVelocity = 1;
            p.overloadBounceT = 0;
          }
        } else {
          const t = 1 - p.liftProgress;
          p.scaleValue =
            p.scaleValue +
            (PHYSICS_CONSTANTS.SCALE_CENTER - p.scaleValue) * Math.min(1, dt * 7 + t * 0.25);
          if (p.liftProgress <= 0.001) {
            p.liftProgress = 0;
            p.scaleValue = PHYSICS_CONSTANTS.SCALE_CENTER;
            p.oscActive = false;
          }
        }
      } else if (p.liftProgress >= 0.999 && p.oscActive) {
        if (p.isOverloaded) {
          p.overloadBounceT += dt;
          const stopVal = p.overloadSide === 'right' ? 20 : 0;
          const dir = p.overloadSide === 'right' ? -1 : 1;
          const bounce =
            Math.exp(-4.5 * p.overloadBounceT) *
            Math.abs(Math.sin(8 * p.overloadBounceT)) *
            1.4;
          p.scaleValue = stopVal + dir * bounce;
        } else {
          // Slow, easy-to-follow damped harmonic oscillation
          const totalRecorded = p.recordedLeftCount + p.recordedRightCount;
          const gamma =
            totalRecorded >= TOTAL_PEAKS_TO_RECORD
              ? PHYSICS_CONSTANTS.POST_RECORD_DAMPING_GAMMA
              : PHYSICS_CONSTANTS.DAMPING_GAMMA;

          p.oscAmplitude *= Math.exp(-gamma * dt);
          p.oscElapsed += dt;

          const omega = PHYSICS_CONSTANTS.OMEGA;
          const nextScale = p.equilibrium + p.oscAmplitude * Math.sin(omega * p.oscElapsed);
          const velocity =
            p.oscAmplitude *
            (omega * Math.cos(omega * p.oscElapsed) - gamma * Math.sin(omega * p.oscElapsed));

          // Genuine Velocity Zero-Crossing Peak Detection (3 Left + 3 Right = 6 Peaks)
          if (totalRecorded < TOTAL_PEAKS_TO_RECORD && p.oscElapsed > 0.4) {
            if (p.nextExpectedSide === 'left' && p.prevVelocity > 0 && velocity <= 0) {
              p.recordedLeftCount += 1;
              p.nextExpectedSide = 'right';
              recordDetectedTurningPoint(
                'left',
                Math.max(p.scaleValue, nextScale),
                p.recordingStageId
              );
            } else if (p.nextExpectedSide === 'right' && p.prevVelocity < 0 && velocity >= 0) {
              p.recordedRightCount += 1;
              p.nextExpectedSide = 'left';
              recordDetectedTurningPoint(
                'right',
                Math.min(p.scaleValue, nextScale),
                p.recordingStageId
              );
            }
          }

          p.prevVelocity = velocity;
          p.scaleValue = Math.max(0, Math.min(20, nextScale));
        }
      }

      applyVisualTransforms(p.scaleValue, p.liftProgress);
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [applyVisualTransforms, recordDetectedTurningPoint]);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, [clearScheduledTimers]);

  const startOscillationForState = useCallback(
    (
      obj: boolean,
      mainW: boolean,
      riderW: boolean,
      stageIdOverride?: ExperimentStageId | null
    ) => {
      const matchedStage =
        stageIdOverride !== undefined
          ? stageIdOverride
          : inferMatchingStage(obj, mainW, riderW);
      const eq = computeBalanceEquilibrium(obj, mainW, riderW);

      setActiveStage(matchedStage);
      setTurningPoints([]);
      setLatestFlashId(null);

      if (matchedStage) {
        setStageRecords((prev) => ({
          ...prev,
          [matchedStage]: {
            ...prev[matchedStage],
            leftReadings: [],
            rightReadings: [],
            avgLeft: null,
            avgRight: null,
            restingPoint: null,
            completed: false,
          },
        }));
      }

      const initialAmp = matchedStage
        ? STAGE_PRESETS[matchedStage].initialAmplitude
        : Math.min(4.5, Math.min(eq.equilibrium, 20 - eq.equilibrium) * 0.85);

      const p = physicsRef.current;
      p.equilibrium = eq.equilibrium;
      p.isOverloaded = eq.isOverloaded;
      p.overloadSide = eq.overloadSide;
      p.oscAmplitude = Math.max(1.5, initialAmp);
      p.oscElapsed = 0;
      p.oscActive = false;
      p.prevVelocity = 1;
      p.nextExpectedSide = 'left';
      p.recordedLeftCount = 0;
      p.recordedRightCount = 0;
      p.recordingStageId = eq.isOverloaded ? null : matchedStage;
      p.liftBlendStartScale = p.scaleValue;
      p.targetLift = 1;

      setIsKnobOn(true);

      if (eq.isOverloaded) {
        setStageMessage(
          eq.overloadSide === 'left'
            ? 'বাম পাল্লা অতিরিক্ত ভারী! ডান পাল্লায় 2.70 gm বাটখারা রেখে সমতা আনুন।'
            : 'ডান পাল্লা অতিরিক্ত ভারী! বাম পাল্লায় পরীক্ষণীয় বস্তু রাখুন।'
        );
      } else if (matchedStage) {
        setStageMessage(
          `${STAGE_PRESETS[matchedStage].stepNumber} চলছে — ধীরে ধীরে ৩টি বাম (x) ও ৩টি ডান (y) প্রান্তের পাঠ গ্রহণ করা হচ্ছে।`
        );
      }
    },
    []
  );

  const animateTweezerAction = useCallback(
    (
      targetPan: 'left' | 'right',
      action: 'place' | 'remove',
      itemType: 'object' | 'weight_2_7' | 'weight_10mg',
      onMidpoint: () => void,
      onComplete: () => void
    ) => {
      setTweezer({
        active: true,
        targetPan,
        action,
        itemType,
        phase: 'entering',
      });

      scheduleTimeout(() => {
        setTweezer({
          active: true,
          targetPan,
          action,
          itemType,
          phase: 'placing',
        });
      }, 70);

      scheduleTimeout(() => {
        onMidpoint();
        setTweezer({
          active: true,
          targetPan,
          action,
          itemType,
          phase: 'retracting',
        });
      }, 620);

      scheduleTimeout(() => {
        setTweezer(null);
        onComplete();
      }, 1120);
    },
    [scheduleTimeout]
  );

  const arrestBeamThen = useCallback(
    (afterArrest: () => void) => {
      if (isKnobOn || physicsRef.current.liftProgress > 0.05) {
        setIsKnobOn(false);
        physicsRef.current.targetLift = 0;
        physicsRef.current.oscActive = false;
        scheduleTimeout(afterArrest, 540);
      } else {
        afterArrest();
      }
    },
    [isKnobOn, scheduleTimeout]
  );

  const handleRunStagePreset = useCallback(
    (stageId: ExperimentStageId) => {
      clearScheduledTimers();
      setActiveModule('simulation');
      setSpotlight('all');
      const preset = STAGE_PRESETS[stageId];
      setActiveStage(stageId);
      setStageMessage(`${preset.stepNumber} প্রস্তুত হচ্ছে...`);

      const actions: Array<{
        pan: 'left' | 'right';
        action: 'place' | 'remove';
        item: 'object' | 'weight_2_7' | 'weight_10mg';
        apply: () => void;
      }> = [];

      if (hasRiderWeight && !preset.hasRiderWeight) {
        actions.push({
          pan: 'right',
          action: 'remove',
          item: 'weight_10mg',
          apply: () => setHasRiderWeight(false),
        });
      }
      if (hasMainWeight && !preset.hasMainWeight) {
        actions.push({
          pan: 'right',
          action: 'remove',
          item: 'weight_2_7',
          apply: () => setHasMainWeight(false),
        });
      }
      if (hasObject && !preset.hasObject) {
        actions.push({
          pan: 'left',
          action: 'remove',
          item: 'object',
          apply: () => setHasObject(false),
        });
      }
      if (!hasObject && preset.hasObject) {
        actions.push({
          pan: 'left',
          action: 'place',
          item: 'object',
          apply: () => setHasObject(true),
        });
      }
      if (!hasMainWeight && preset.hasMainWeight) {
        actions.push({
          pan: 'right',
          action: 'place',
          item: 'weight_2_7',
          apply: () => setHasMainWeight(true),
        });
      }
      if (!hasRiderWeight && preset.hasRiderWeight) {
        actions.push({
          pan: 'right',
          action: 'place',
          item: 'weight_10mg',
          apply: () => setHasRiderWeight(true),
        });
      }

      const executeQueue = (index: number) => {
        if (index >= actions.length) {
          scheduleTimeout(() => {
            startOscillationForState(
              preset.hasObject,
              preset.hasMainWeight,
              preset.hasRiderWeight,
              stageId
            );
          }, 220);
          return;
        }

        const stepItem = actions[index];
        const actionLabel =
          stepItem.item === 'object'
            ? stepItem.action === 'place'
              ? 'চিমটা দিয়ে বাম পাল্লায় পরীক্ষণীয় বস্তু রাখা হচ্ছে...'
              : 'বাম পাল্লা থেকে পরীক্ষণীয় বস্তু সরানো হচ্ছে...'
            : stepItem.item === 'weight_2_7'
              ? stepItem.action === 'place'
                ? 'চিমটা দিয়ে ডান পাল্লায় 2.70 gm বাটখারা রাখা হচ্ছে...'
                : 'ডান পাল্লা থেকে 2.70 gm বাটখারা সরানো হচ্ছে...'
              : stepItem.action === 'place'
                ? 'চিমটা দিয়ে ডান পাল্লায় +10 mg বাটখারা যোগ করা হচ্ছে...'
                : 'ডান পাল্লা থেকে 10 mg বাটখারা সরানো হচ্ছে...';

        setStageMessage(actionLabel);
        animateTweezerAction(
          stepItem.pan,
          stepItem.action,
          stepItem.item,
          stepItem.apply,
          () => executeQueue(index + 1)
        );
      };

      arrestBeamThen(() => executeQueue(0));
    },
    [
      animateTweezerAction,
      arrestBeamThen,
      clearScheduledTimers,
      hasMainWeight,
      hasObject,
      hasRiderWeight,
      scheduleTimeout,
      startOscillationForState,
    ]
  );

  const handleToggleKnob = useCallback(() => {
    if (tweezer?.active) return;
    clearScheduledTimers();
    setActiveModule('simulation');
    if (isKnobOn) {
      setIsKnobOn(false);
      physicsRef.current.targetLift = 0;
      physicsRef.current.oscActive = false;
      setStageMessage('হাতল বন্ধ করা হয়েছে — নিক্তি দণ্ড নিরাপদে স্থির অবস্থায় আছে।');
    } else {
      startOscillationForState(hasObject, hasMainWeight, hasRiderWeight);
    }
  }, [
    clearScheduledTimers,
    hasMainWeight,
    hasObject,
    hasRiderWeight,
    isKnobOn,
    startOscillationForState,
    tweezer?.active,
  ]);

  const handleToggleObject = useCallback(() => {
    if (tweezer?.active) return;
    clearScheduledTimers();
    setActiveModule('simulation');
    const nextObj = !hasObject;
    setStageMessage(
      nextObj
        ? 'চিমটা দিয়ে বাম পাল্লায় পরীক্ষণীয় বস্তু স্থাপন করা হচ্ছে...'
        : 'বাম পাল্লা থেকে পরীক্ষণীয় বস্তু সরানো হচ্ছে...'
    );
    arrestBeamThen(() => {
      animateTweezerAction(
        'left',
        nextObj ? 'place' : 'remove',
        'object',
        () => setHasObject(nextObj),
        () => {
          const matched = inferMatchingStage(nextObj, hasMainWeight, hasRiderWeight);
          setActiveStage(matched);
          setTurningPoints([]);
          setStageMessage(
            nextObj
              ? 'বাম পাল্লায় বস্তু রাখা হয়েছে। দোলন দেখতে হাতল চালু করুন।'
              : 'বাম পাল্লা খালি করা হয়েছে। দোলন দেখতে হাতল চালু করুন।'
          );
        }
      );
    });
  }, [
    animateTweezerAction,
    arrestBeamThen,
    clearScheduledTimers,
    hasMainWeight,
    hasObject,
    hasRiderWeight,
    tweezer?.active,
  ]);

  const handleToggleMainWeight = useCallback(() => {
    if (tweezer?.active) return;
    clearScheduledTimers();
    setActiveModule('simulation');
    const nextW = !hasMainWeight;
    setStageMessage(
      nextW
        ? 'চিমটা দিয়ে ডান পাল্লায় 2.70 gm বাটখারা রাখা হচ্ছে...'
        : 'ডান পাল্লা থেকে 2.70 gm বাটখারা সরানো হচ্ছে...'
    );
    arrestBeamThen(() => {
      animateTweezerAction(
        'right',
        nextW ? 'place' : 'remove',
        'weight_2_7',
        () => setHasMainWeight(nextW),
        () => {
          const matched = inferMatchingStage(hasObject, nextW, hasRiderWeight);
          setActiveStage(matched);
          setTurningPoints([]);
          setStageMessage(
            nextW
              ? 'ডান পাল্লায় 2.70 gm বাটখারা স্থাপিত হয়েছে। দোলন দেখতে হাতল চালু করুন।'
              : 'ডান পাল্লা থেকে 2.70 gm বাটখারা সরানো হয়েছে।'
          );
        }
      );
    });
  }, [
    animateTweezerAction,
    arrestBeamThen,
    clearScheduledTimers,
    hasMainWeight,
    hasObject,
    hasRiderWeight,
    tweezer?.active,
  ]);

  const handleToggleRiderWeight = useCallback(() => {
    if (tweezer?.active) return;
    clearScheduledTimers();
    setActiveModule('simulation');
    const nextRider = !hasRiderWeight;
    setStageMessage(
      nextRider
        ? 'চিমটা দিয়ে ডান পাল্লায় +10 mg ভগ্নাংশ বাটখারা যোগ করা হচ্ছে...'
        : 'ডান পাল্লা থেকে 10 mg বাটখারা সরানো হচ্ছে...'
    );
    arrestBeamThen(() => {
      animateTweezerAction(
        'right',
        nextRider ? 'place' : 'remove',
        'weight_10mg',
        () => setHasRiderWeight(nextRider),
        () => {
          const matched = inferMatchingStage(hasObject, hasMainWeight, nextRider);
          setActiveStage(matched);
          setTurningPoints([]);
          setStageMessage(
            nextRider
              ? 'ডান পাল্লায় +10 mg বাটখারা যোগ করা হয়েছে। দোলন দেখতে হাতল চালু করুন।'
              : 'ডান পাল্লা থেকে 10 mg বাটখারা সরানো হয়েছে।'
          );
        }
      );
    });
  }, [
    animateTweezerAction,
    arrestBeamThen,
    clearScheduledTimers,
    hasMainWeight,
    hasObject,
    hasRiderWeight,
    tweezer?.active,
  ]);

  const handleStagePanClick = useCallback(
    (pan: 'left' | 'right') => {
      if (pan === 'left') {
        handleToggleObject();
      } else if (!hasMainWeight) {
        handleToggleMainWeight();
      } else {
        handleToggleRiderWeight();
      }
    },
    [handleToggleMainWeight, handleToggleObject, handleToggleRiderWeight, hasMainWeight]
  );

  const handleResetAll = useCallback(() => {
    clearScheduledTimers();
    setTweezer(null);
    setIsKnobOn(false);
    setHasObject(false);
    setHasMainWeight(false);
    setHasRiderWeight(false);
    setSpotlight('all');
    setActiveStage('stage1');
    setStageRecords(createInitialStageRecords());
    setTurningPoints([]);
    setLatestFlashId(null);
    setStageMessage('পরীক্ষণ পুনরায় শুরু করা হয়েছে। ধাপ ১ নির্বাচন করুন অথবা হাতল চালু করুন।');

    const p = physicsRef.current;
    p.targetLift = 0;
    p.oscActive = false;
    p.equilibrium = PHYSICS_CONSTANTS.EMPTY_RESTING_POINT;
    p.isOverloaded = false;
    p.overloadSide = null;
    p.recordedLeftCount = 0;
    p.recordedRightCount = 0;
  }, [clearScheduledTimers]);

  const activeRecord = activeStage ? stageRecords[activeStage] : null;
  const activeSpotlightInfo = SPOTLIGHT_MAP[spotlight];
  const completedCount = STAGE_ORDER.filter((id) => stageRecords[id].completed).length;
  const allCompleted = completedCount === 3;

  return (
    <div className="min-h-screen lg:h-screen w-full bg-[#eef6ff] text-slate-900 flex flex-col lg:flex-row overflow-x-hidden lg:overflow-hidden">
      {/* LEFT PANEL: Enlarged, Clear & Bold 365px Studio Control Panel */}
      <ControlPanel
        activeStage={activeStage}
        activeModule={activeModule}
        stageRecords={stageRecords}
        isKnobOn={isKnobOn}
        hasObject={hasObject}
        hasMainWeight={hasMainWeight}
        hasRiderWeight={hasRiderWeight}
        isAnimatingTweezers={Boolean(tweezer?.active)}
        spotlight={spotlight}
        onSelectSpotlight={(part) => {
          setSpotlight(part);
          if (part !== 'all') setActiveModule('simulation');
        }}
        onSelectModule={setActiveModule}
        onRunStagePreset={handleRunStagePreset}
        onToggleKnob={handleToggleKnob}
        onToggleObject={handleToggleObject}
        onToggleMainWeight={handleToggleMainWeight}
        onToggleRiderWeight={handleToggleRiderWeight}
        onResetAll={handleResetAll}
      />

      {/* RIGHT WORKSPACE: Two Clean Switchable Modules */}
      <main className="relative flex-1 flex flex-col min-h-[680px] lg:min-h-0 bg-gradient-to-br from-[#f2f8ff] via-[#e8f3ff] to-[#dcecff] overflow-hidden">
        {/* Top Module Switcher Bar */}
        <div className="shrink-0 px-4 sm:px-6 py-2.5 border-b border-sky-200 bg-white/95 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#e8f3ff] border border-sky-200">
            <button
              type="button"
              onClick={() => setActiveModule('simulation')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13.5px] font-bold transition-colors whitespace-nowrap ${
                activeModule === 'simulation'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-950 hover:bg-white/70'
              }`}
            >
              <FlaskConical className="w-4 h-4" />
              <span>১. নিক্তি সিমুলেশন ও লাইভ পাঠ</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('report')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13.5px] font-bold transition-colors whitespace-nowrap ${
                activeModule === 'report'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : allCompleted
                    ? 'bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-white/70'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>২. সম্পূর্ণ ছক, হিসাব ও ফলাফল</span>
              <span className="font-mono text-xs opacity-90">({completedCount}/৩)</span>
            </button>
          </div>

          <div className="hidden xl:flex items-center gap-2 text-xs font-semibold text-slate-600 whitespace-nowrap">
            <span>{activeStage ? STAGE_PRESETS[activeStage].title : 'মুক্ত পর্যবেক্ষণ মোড'}</span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* MODULE 1: INTERACTIVE SIMULATION STAGE (Balance Left + Zoom & Live Table Right) */}
        {/* ================================================================= */}
        {activeModule === 'simulation' ? (
          <div className="flex-1 min-h-0 flex flex-col xl:flex-row items-stretch overflow-y-auto xl:overflow-hidden p-3 sm:p-4 gap-3.5">
            {/* Left/Center Stage Area: Analytical Balance SVG with Zero Overlap */}
            <div className="relative flex-1 min-h-[420px] xl:min-h-0 flex items-center justify-center">
              {/* Contextual Spotlight Callout Card */}
              {spotlight !== 'all' && (
                <div className="absolute top-1 left-1 z-20 max-w-[300px] rounded-xl bg-white/95 border-2 border-sky-400 p-3.5 shadow-lg shadow-sky-900/10">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-sky-700">
                        যন্ত্রাংশ পরিচিতি
                      </span>
                      <h2 className="text-[15px] font-bold text-slate-950 mt-0.5">
                        {activeSpotlightInfo.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSpotlight('all')}
                      aria-label="সম্পূর্ণ নিক্তি দেখুন"
                      className="p-1 rounded-md text-slate-600 hover:text-slate-950 hover:bg-sky-50 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[13px] font-medium text-slate-700 mt-2 leading-relaxed">
                    {activeSpotlightInfo.description}
                  </p>
                  <div className="mt-2.5 pt-2 border-t border-sky-100 text-xs font-bold text-sky-800">
                    মূল কাজ: {activeSpotlightInfo.keyFunction}
                  </div>
                </div>
              )}

              <div className="w-full max-w-[680px] h-full flex items-center justify-center">
                <AnalyticalBalanceSVG
                  refs={svgRefs}
                  spotlight={spotlight}
                  isKnobOn={isKnobOn}
                  onToggleKnob={handleToggleKnob}
                  hasObject={hasObject}
                  hasMainWeight={hasMainWeight}
                  hasRiderWeight={hasRiderWeight}
                  tweezer={tweezer}
                  onPanClick={handleStagePanClick}
                />
              </div>
            </div>

            {/* Right Column of Stage: Enlarged Optical Loupe on Top + Live Oscillation Readings Directly Below */}
            <div className="w-full xl:w-[420px] 2xl:w-[445px] shrink-0 min-h-0 flex flex-col justify-start gap-2.5 pb-1 xl:overflow-y-auto xl:pr-1 lab-scroll">
              <OpticalLoupe
                needleRef={loupeNeedleRef}
                liveReadingTextRef={liveReadingTextRef}
                turningPoints={turningPoints}
                latestFlashId={latestFlashId}
                restingPoint={activeRecord?.restingPoint ?? null}
                activeSymbol={activeRecord?.symbol ?? null}
                isKnobOn={isKnobOn}
                isOverloaded={balanceMetrics.isOverloaded}
              />

              <LiveOscillationCard
                activeStage={activeStage}
                stageRecords={stageRecords}
                isKnobOn={isKnobOn}
                onOpenReportModule={() => setActiveModule('report')}
              />
            </div>
          </div>
        ) : (
          /* ================================================================= */
          /* MODULE 2: COMPLETE DYNAMIC TABLE, CALCULATION & RESULT MODULE     */
          /* ================================================================= */
          <ReportModule
            activeStage={activeStage}
            stageRecords={stageRecords}
            isAnimatingTweezers={Boolean(tweezer?.active)}
            onRunStageFromReport={handleRunStagePreset}
            onBackToSimulation={() => setActiveModule('simulation')}
            onResetAll={handleResetAll}
          />
        )}

        {/* Bottom Studio Action & Guidance Ribbon */}
        <div className="shrink-0 px-4 sm:px-6 py-2.5 border-t border-sky-200 bg-white/95 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] text-slate-800 font-semibold min-w-0">
            {balanceMetrics.isOverloaded && isKnobOn ? (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-sky-600 shrink-0" />
            )}
            <span className="truncate sm:whitespace-normal">{stageMessage}</span>
          </div>

          <div className="flex items-center gap-4 text-[13px] shrink-0">
            <div className="hidden sm:flex items-center gap-2 text-slate-700 font-medium tabular-nums">
              <span>
                বাম পাল্লা:{' '}
                <strong className="text-slate-950 font-bold">
                  {hasObject ? 'অজানা বস্তু' : 'খালি'}
                </strong>
              </span>
              <span className="text-sky-300" aria-hidden="true">
                ·
              </span>
              <span>
                ডান পাল্লা:{' '}
                <strong className="text-amber-800 font-mono font-bold">
                  {(
                    (hasMainWeight ? PHYSICS_CONSTANTS.MAIN_WEIGHT_GM : 0) +
                    (hasRiderWeight ? PHYSICS_CONSTANTS.RIDER_WEIGHT_GM : 0)
                  ).toFixed(2)}{' '}
                  gm
                </strong>
              </span>
            </div>

            {isKnobOn && !balanceMetrics.isOverloaded && activeModule === 'simulation' && (
              <button
                type="button"
                disabled={Boolean(tweezer?.active)}
                onClick={() =>
                  startOscillationForState(hasObject, hasMainWeight, hasRiderWeight, activeStage)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-300 text-xs font-bold transition-colors whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>পুনঃদোলন</span>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
