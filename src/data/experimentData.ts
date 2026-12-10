import {
  ExperimentStageId,
  SpotlightInfo,
  SpotlightPart,
  StagePresetConfig,
  StageRecord,
} from '../types/lab';

/**
 * Physical parameters calibrated precisely to the HSC Practical dataset:
 * - Empty resting point P = 10.5 (3 Left: 18,18,18 -> 18.0; 3 Right: 3,3,3 -> 3.0)
 * - With unknown object (left) and W = 2.70 gm (right): Q = 13.5 (16,16,16 & 11,11,11)
 * - With unknown object (left) and W + 10 mg = 2.71 gm (right): R = 17.0 (19,19,19 & 15,15,15)
 * - Sensitivity: ΔS / Δm = (17.0 - 13.5) / 0.01 gm = 350 divisions/gm
 * - True object mass: 2.70 - (3.0 / 350) = 2.69142857... gm (displayed 2.6914 gm)
 * - Slow, student-friendly oscillation period T = 5.4 s (2.7 s per half-swing)
 */
export const PHYSICS_CONSTANTS = {
  EMPTY_RESTING_POINT: 10.5,
  SENSITIVITY_DIV_PER_GRAM: 350,
  UNKNOWN_OBJECT_TRUE_MASS_GM: 2.7 - 3.0 / 350, // 2.6914285714 gm
  MAIN_WEIGHT_GM: 2.7,
  RIDER_WEIGHT_GM: 0.01, // 10 mg
  /** Slow angular frequency (rad/s) -> Period T = 5.4s so students can clearly watch each turning point */
  OMEGA: (2 * Math.PI) / 5.4,
  /** Very low agate knife-edge friction damping during the 6 recorded peaks (1/s) */
  DAMPING_GAMMA: 0.0012,
  /** Gentle natural settling damping after all 6 turning points (3L + 3R) are captured */
  POST_RECORD_DAMPING_GAMMA: 0.032,
  /** Scale divisions span 0 (right) to 20 (left), center = 10 */
  SCALE_MIN: 0,
  SCALE_MAX: 20,
  SCALE_CENTER: 10,
  /** Maximum beam tilt in degrees when pointer moves from 10 to 0 or 20 */
  MAX_BEAM_TILT_DEG: 9.2,
  /** Number of readings recorded on each side (x1, x2, x3 and y1, y2, y3) */
  READINGS_PER_SIDE: 3,
} as const;

export const STAGE_PRESETS: Record<ExperimentStageId, StagePresetConfig> = {
  stage1: {
    id: 'stage1',
    stepNumber: 'ধাপ ১',
    symbol: 'P',
    title: 'ধাপ ১: খালি পাল্লায় স্থির বিন্দু (P)',
    shortTitle: 'খালি পাল্লায় স্থির বিন্দু (P)',
    conditionLabel: 'উভয় পাল্লা খালি (০ gm)',
    subtitle: 'উভয় পাল্লা খালি রেখে দোলনের ৩টি বাম (x) ও ৩টি ডান (y) প্রান্তের পাঠ',
    hasObject: false,
    hasMainWeight: false,
    hasRiderWeight: false,
    expectedEquilibrium: 10.5,
    initialAmplitude: 7.56,
    expectedLeft: [18, 18, 18],
    expectedRight: [3, 3, 3],
  },
  stage2: {
    id: 'stage2',
    stepNumber: 'ধাপ ২',
    symbol: 'Q',
    title: 'ধাপ ২: বস্তু ও W = 2.7 gm ওজনে (Q)',
    shortTitle: 'বস্তু ও W = 2.7 gm ওজনে (Q)',
    conditionLabel: 'বাম পাল্লায় বস্তু + ডান পাল্লায় 2.70 gm',
    subtitle: 'বাম পাল্লায় অজানা বস্তু ও ডান পাল্লায় 2.70 gm বাটখারা রেখে পাঠ',
    hasObject: true,
    hasMainWeight: true,
    hasRiderWeight: false,
    expectedEquilibrium: 13.5,
    initialAmplitude: 2.52,
    expectedLeft: [16, 16, 16],
    expectedRight: [11, 11, 11],
  },
  stage3: {
    id: 'stage3',
    stepNumber: 'ধাপ ৩',
    symbol: 'R',
    title: 'ধাপ ৩: W + 10 mg ওজনে স্থির বিন্দু (R)',
    shortTitle: 'W + 10 mg ওজনে স্থির বিন্দু (R)',
    conditionLabel: 'বাম পাল্লায় বস্তু + ডান পাল্লায় 2.71 gm',
    subtitle: 'ডান পাল্লায় অতিরিক্ত 10 mg (0.01 gm) বাটখারা যোগ করে পাঠ',
    hasObject: true,
    hasMainWeight: true,
    hasRiderWeight: true,
    expectedEquilibrium: 17.0,
    initialAmplitude: 2.02,
    expectedLeft: [19, 19, 19],
    expectedRight: [15, 15, 15],
  },
};

export const STAGE_ORDER: ExperimentStageId[] = ['stage1', 'stage2', 'stage3'];

export const SPOTLIGHT_PARTS: SpotlightInfo[] = [
  {
    id: 'all',
    label: 'সম্পূর্ণ নিক্তি',
    shortLabel: 'সম্পূর্ণ নিক্তি',
    title: 'রাসায়নিক নিক্তি (সম্পূর্ণ যন্ত্র)',
    description:
      'কাচের আবরণযুক্ত সূক্ষ্ম রাসায়নিক নিক্তি, যা বাতাসের প্রবাহ থেকে দণ্ডকে রক্ষা করে মিলিগ্রাম পর্যন্ত নির্ভুল ভর পরিমাপ করতে পারে।',
    keyFunction: 'দোলন পদ্ধতিতে সূক্ষ্ম ভর পরিমাপ',
  },
  {
    id: 'beam',
    label: 'নিক্তি দণ্ড (Beam)',
    shortLabel: 'নিক্তি দণ্ড',
    title: 'পিতলের নিক্তি দণ্ড (Balance Beam)',
    description:
      'হালকা অথচ দৃঢ় ত্রিভুজাকার পিতলের দণ্ড, যার ঠিক মধ্যভাগে অ্যাগেট পাথরের ক্ষুরধার আলম্ব (Knife-edge) রয়েছে। এটি ঘর্ষণহীনভাবে দুলতে পারে।',
    keyFunction: 'উভয় পাল্লার ভরের সমতা ও দোলন নিয়ন্ত্রণ',
  },
  {
    id: 'pans',
    label: 'দুই পাল্লা (Pans)',
    shortLabel: 'দুই পাল্লা',
    title: 'বাম ও ডান পাল্লা (Weighing Pans)',
    description:
      'মরিচারোধী ইস্পাতের দুটি সমান ভরের পাল্লা। বাম পাল্লায় পরীক্ষণীয় বস্তু এবং ডান পাল্লায় চিমটার সাহায্যে প্রমাণ বাটখারা রাখা হয়।',
    keyFunction: 'বাম পাল্লায় বস্তু ও ডান পাল্লায় বাটখারা স্থাপন',
  },
  {
    id: 'pointer_scale',
    label: 'সূচক কাঁটা ও স্কেল (Pointer & Scale)',
    shortLabel: 'সূচক কাঁটা ও স্কেল',
    title: 'সূচক কাঁটা ও গজদন্ত স্কেল (Pointer & Ivory Scale)',
    description:
      'দণ্ডের মধ্যবিন্দু থেকে নিচে ঝুলন্ত দীর্ঘ সূচক কাঁটা। নিচে ০ থেকে ২০ পর্যন্ত দাগকাটা সাদা স্কেল থাকে, যার ঠিক মাঝখানের দাগ হলো ১০।',
    keyFunction: 'বাম ও ডান প্রান্তের সর্বোচ্চ দোলন পাঠ গ্রহণ',
  },
  {
    id: 'knob',
    label: 'হাতল (Arrestment Knob)',
    shortLabel: 'হাতল',
    title: 'নিয়ন্ত্রণ হাতল (Arrestment Knob)',
    description:
      'নিক্তির পাদদেশের সামনে থাকা ঘূর্ণায়মান হাতল। এটি ডানে ঘোরালে দণ্ড ও পাল্লা মুক্ত হয়ে দুলতে শুরু করে; বাটখারা ওঠানো-নামানোর সময় হাতল অবশ্যই বন্ধ রাখতে হয়।',
    keyFunction: 'দণ্ড উত্তোলন ও নিরাপদ স্থিরকরণ',
  },
];

export const SPOTLIGHT_MAP: Record<SpotlightPart, SpotlightInfo> = SPOTLIGHT_PARTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<SpotlightPart, SpotlightInfo>
);

export function createInitialStageRecords(): Record<ExperimentStageId, StageRecord> {
  return {
    stage1: {
      stageId: 'stage1',
      symbol: 'P',
      leftReadings: [],
      rightReadings: [],
      avgLeft: null,
      avgRight: null,
      restingPoint: null,
      completed: false,
    },
    stage2: {
      stageId: 'stage2',
      symbol: 'Q',
      leftReadings: [],
      rightReadings: [],
      avgLeft: null,
      avgRight: null,
      restingPoint: null,
      completed: false,
    },
    stage3: {
      stageId: 'stage3',
      symbol: 'R',
      leftReadings: [],
      rightReadings: [],
      avgLeft: null,
      avgRight: null,
      restingPoint: null,
      completed: false,
    },
  };
}

/**
 * Computes physical equilibrium scale value (0 to 20, where 20 is left and 0 is right).
 */
export function computeBalanceEquilibrium(
  hasObject: boolean,
  hasMainWeight: boolean,
  hasRiderWeight: boolean
): {
  leftMassGm: number;
  rightMassGm: number;
  equilibrium: number;
  isOverloaded: boolean;
  overloadSide: 'left' | 'right' | null;
} {
  const leftMassGm = hasObject ? PHYSICS_CONSTANTS.UNKNOWN_OBJECT_TRUE_MASS_GM : 0;
  const rightMassGm =
    (hasMainWeight ? PHYSICS_CONSTANTS.MAIN_WEIGHT_GM : 0) +
    (hasRiderWeight ? PHYSICS_CONSTANTS.RIDER_WEIGHT_GM : 0);

  const deltaM = rightMassGm - leftMassGm;
  const rawEq =
    PHYSICS_CONSTANTS.EMPTY_RESTING_POINT +
    PHYSICS_CONSTANTS.SENSITIVITY_DIV_PER_GRAM * deltaM;

  if (rawEq > PHYSICS_CONSTANTS.SCALE_MAX + 0.4) {
    return {
      leftMassGm,
      rightMassGm,
      equilibrium: PHYSICS_CONSTANTS.SCALE_MAX,
      isOverloaded: true,
      overloadSide: 'right',
    };
  }
  if (rawEq < PHYSICS_CONSTANTS.SCALE_MIN - 0.4) {
    return {
      leftMassGm,
      rightMassGm,
      equilibrium: PHYSICS_CONSTANTS.SCALE_MIN,
      isOverloaded: true,
      overloadSide: 'left',
    };
  }

  return {
    leftMassGm,
    rightMassGm,
    equilibrium: rawEq,
    isOverloaded: false,
    overloadSide: null,
  };
}

/**
 * Formats numbers cleanly with fixed decimals when needed.
 */
export function formatNum(val: number | null, decimals = 1): string {
  if (val === null || Number.isNaN(val)) return '—';
  return val.toFixed(decimals);
}

/**
 * Computes true mass Wt using the HSC Oscillation formula:
 * Wt = W + (Q - P) / ((Q - R) * 100) gm
 */
export function computeTrueMass(
  P: number | null,
  Q: number | null,
  R: number | null,
  W = PHYSICS_CONSTANTS.MAIN_WEIGHT_GM
): number | null {
  if (P === null || Q === null || R === null) return null;
  const denom = (Q - R) * 100;
  if (Math.abs(denom) < 1e-6) return null;
  return W + (Q - P) / denom;
}
