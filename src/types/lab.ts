export type SpotlightPart =
  | 'all'
  | 'beam'
  | 'pans'
  | 'pointer_scale'
  | 'knob';

export type ExperimentStageId = 'stage1' | 'stage2' | 'stage3';

export type WorkspaceModule = 'simulation' | 'report';

export interface TurningPointEvent {
  id: number;
  side: 'left' | 'right';
  /** Index within its side: 1, 2, 3 for left and 1, 2, 3 for right */
  index: number;
  /** Exact detected scale reading (0 to 20, where 20 is left and 0 is right) */
  rawValue: number;
  /** Rounded reading logged to the practical notebook */
  recordedValue: number;
  timestamp: number;
}

export interface StageRecord {
  stageId: ExperimentStageId;
  symbol: 'P' | 'Q' | 'R';
  leftReadings: number[];
  rightReadings: number[];
  avgLeft: number | null;
  avgRight: number | null;
  restingPoint: number | null;
  completed: boolean;
}

export interface TweezerAnimation {
  active: boolean;
  targetPan: 'left' | 'right';
  action: 'place' | 'remove';
  itemType: 'object' | 'weight_2_7' | 'weight_10mg';
  phase: 'entering' | 'placing' | 'retracting';
}

export interface SpotlightInfo {
  id: SpotlightPart;
  label: string;
  shortLabel: string;
  title: string;
  description: string;
  keyFunction: string;
}

export interface StagePresetConfig {
  id: ExperimentStageId;
  stepNumber: string;
  symbol: 'P' | 'Q' | 'R';
  title: string;
  shortTitle: string;
  conditionLabel: string;
  subtitle: string;
  hasObject: boolean;
  hasMainWeight: boolean;
  hasRiderWeight: boolean;
  expectedEquilibrium: number;
  initialAmplitude: number;
  expectedLeft: [number, number, number];
  expectedRight: [number, number, number];
}
