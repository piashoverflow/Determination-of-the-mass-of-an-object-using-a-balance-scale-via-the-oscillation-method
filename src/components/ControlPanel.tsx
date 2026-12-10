import React from 'react';
import {
  Check,
  RotateCcw,
  Play,
  Power,
  Eye,
  Scale,
  Package,
  SlidersHorizontal,
  ClipboardList,
} from 'lucide-react';
import {
  ExperimentStageId,
  SpotlightPart,
  StageRecord,
  WorkspaceModule,
} from '../types/lab';
import {
  PHYSICS_CONSTANTS,
  SPOTLIGHT_PARTS,
  STAGE_ORDER,
  STAGE_PRESETS,
  computeTrueMass,
  formatNum,
} from '../data/experimentData';

interface ControlPanelProps {
  activeStage: ExperimentStageId | null;
  activeModule: WorkspaceModule;
  stageRecords: Record<ExperimentStageId, StageRecord>;
  isKnobOn: boolean;
  hasObject: boolean;
  hasMainWeight: boolean;
  hasRiderWeight: boolean;
  isAnimatingTweezers: boolean;
  spotlight: SpotlightPart;
  onSelectSpotlight: (part: SpotlightPart) => void;
  onSelectModule: (module: WorkspaceModule) => void;
  onRunStagePreset: (stageId: ExperimentStageId) => void;
  onToggleKnob: () => void;
  onToggleObject: () => void;
  onToggleMainWeight: () => void;
  onToggleRiderWeight: () => void;
  onResetAll: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  activeStage,
  activeModule,
  stageRecords,
  isKnobOn,
  hasObject,
  hasMainWeight,
  hasRiderWeight,
  isAnimatingTweezers,
  spotlight,
  onSelectSpotlight,
  onSelectModule,
  onRunStagePreset,
  onToggleKnob,
  onToggleObject,
  onToggleMainWeight,
  onToggleRiderWeight,
  onResetAll,
}) => {
  const P = stageRecords.stage1.restingPoint;
  const Q = stageRecords.stage2.restingPoint;
  const R = stageRecords.stage3.restingPoint;
  const completedCount = [P, Q, R].filter((v) => v !== null).length;
  const trueMass = computeTrueMass(P, Q, R, PHYSICS_CONSTANTS.MAIN_WEIGHT_GM);

  return (
    <aside className="w-full lg:w-[365px] lg:min-w-[365px] lg:max-w-[365px] bg-white border-b lg:border-b-0 lg:border-r border-sky-200 flex flex-col lg:h-screen overflow-hidden shadow-sm shadow-sky-900/5">
      {/* Studio Sidebar Header */}
      <div className="px-4 py-4 border-b border-sky-200 bg-[#edf5ff] shrink-0">
        <div className="flex items-start justify-between gap-2.5">
          <div>
            <h1 className="text-[18px] font-bold text-slate-950 leading-snug">
              দোলন পদ্ধতিতে বস্তুর ভর নির্ণয়
            </h1>
            <p className="text-[13px] font-semibold text-slate-700 mt-0.5">
              এইচএসসি পদার্থবিজ্ঞান · রাসায়নিক নিক্তি
            </p>
          </div>
          <button
            type="button"
            onClick={onResetAll}
            title="সব পাঠ মুছে পুনরায় শুরু করুন"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-bold text-sky-900 bg-white hover:bg-sky-50 border border-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>রিসেট</span>
          </button>
        </div>
      </div>

      {/* Scrollable Control Body — Larger, Clearer & Bolder Bengali Text */}
      <div className="flex-1 overflow-y-auto lab-scroll px-4 py-4 space-y-5 bg-white">
        {/* SECTION 1: 3-Stage Automated/Interactive Experiment Presets */}
        <section aria-labelledby="stages-heading">
          <div className="flex items-center justify-between mb-2.5">
            <h2
              id="stages-heading"
              className="text-[15px] font-bold text-slate-900 flex items-center gap-1.5"
            >
              <Play className="w-4 h-4 text-sky-600" />
              <span>পরীক্ষণের ধাপসমূহ (প্রিসেট)</span>
            </h2>
            <span className="text-[13px] font-bold text-sky-800 tabular-nums">
              {completedCount}/৩ সম্পন্ন
            </span>
          </div>

          <div className="space-y-2.5">
            {STAGE_ORDER.map((stageId) => {
              const preset = STAGE_PRESETS[stageId];
              const rec = stageRecords[stageId];
              const isActive = activeStage === stageId;

              return (
                <button
                  key={stageId}
                  type="button"
                  disabled={isAnimatingTweezers}
                  onClick={() => onRunStagePreset(stageId)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl border-2 transition-all disabled:opacity-60 ${
                    isActive
                      ? 'bg-sky-50 border-sky-600 text-slate-950 shadow-xs'
                      : 'bg-[#f8fbff] border-sky-100 text-slate-900 hover:border-sky-300 hover:bg-sky-50/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14.5px] font-bold leading-snug text-slate-950">
                      {preset.title}
                    </span>
                    {rec.completed ? (
                      <span className="inline-flex items-center gap-1 text-[13px] font-mono font-bold text-emerald-700 whitespace-nowrap shrink-0">
                        <Check className="w-4 h-4" />
                        {preset.symbol}={formatNum(rec.restingPoint, 1)}
                      </span>
                    ) : isActive ? (
                      <span className="text-[13px] font-bold text-sky-700 whitespace-nowrap shrink-0">
                        চলমান
                      </span>
                    ) : (
                      <span className="text-[13px] font-bold text-slate-500 whitespace-nowrap shrink-0">
                        চালান
                      </span>
                    )}
                  </div>
                  <p className="text-[12.5px] font-medium text-slate-700 mt-1 leading-relaxed">
                    {preset.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        <hr className="border-sky-100" />

        {/* SECTION 2: Interactive Arrestment Knob & Pans Control */}
        <section aria-labelledby="manual-heading">
          <h2
            id="manual-heading"
            className="text-[15px] font-bold text-slate-900 flex items-center gap-1.5 mb-2.5"
          >
            <SlidersHorizontal className="w-4 h-4 text-sky-600" />
            <span>হাতল ও পাল্লা নিয়ন্ত্রণ</span>
          </h2>

          {/* Arrestment Knob Toggle */}
          <button
            type="button"
            disabled={isAnimatingTweezers}
            onClick={onToggleKnob}
            className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl border-2 text-[14px] font-bold transition-colors disabled:opacity-60 ${
              isKnobOn
                ? 'bg-emerald-50 border-emerald-600 text-emerald-950 hover:bg-emerald-100/80'
                : 'bg-sky-600 border-sky-700 text-white hover:bg-sky-700'
            }`}
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <Power className="w-4 h-4" />
              <span>হাতল (Knob)</span>
            </span>
            <span className="whitespace-nowrap">
              {isKnobOn ? 'চালু · বন্ধ করুন' : 'বন্ধ · চালু করুন'}
            </span>
          </button>

          {/* Left Pan & Right Pan Weight Box Controls */}
          <div className="mt-3 grid grid-cols-1 gap-2.5">
            {/* Left Pan: Unknown Object */}
            <button
              type="button"
              disabled={isAnimatingTweezers}
              onClick={onToggleObject}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border-2 text-[13.5px] font-bold transition-colors disabled:opacity-60 ${
                hasObject
                  ? 'bg-orange-50 border-orange-500 text-orange-950'
                  : 'bg-[#f8fbff] border-sky-200 text-slate-900 hover:border-sky-400'
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <Package className="w-4 h-4 text-orange-600 shrink-0" />
                <span className="truncate">বাম পাল্লা: পরীক্ষণীয় বস্তু</span>
              </span>
              <span
                className={`text-[12.5px] font-bold whitespace-nowrap shrink-0 ${
                  hasObject ? 'text-orange-700' : 'text-slate-600'
                }`}
              >
                {hasObject ? 'রাখা আছে · সরান' : 'খালি · রাখুন'}
              </span>
            </button>

            {/* Right Pan: Fractional Weights */}
            <div className="p-3 rounded-xl bg-[#f8fbff] border-2 border-sky-100">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[13.5px] font-bold text-slate-900 inline-flex items-center gap-1.5">
                  <Scale className="w-4 h-4 text-amber-600" />
                  ডান পাল্লা: বাটখারা
                </span>
                <span className="text-[13.5px] font-mono font-bold tabular-nums text-amber-800">
                  {(
                    (hasMainWeight ? PHYSICS_CONSTANTS.MAIN_WEIGHT_GM : 0) +
                    (hasRiderWeight ? PHYSICS_CONSTANTS.RIDER_WEIGHT_GM : 0)
                  ).toFixed(2)}{' '}
                  gm
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={isAnimatingTweezers}
                  onClick={onToggleMainWeight}
                  className={`px-3 py-2.5 rounded-lg border-2 text-[13.5px] font-bold transition-colors whitespace-nowrap disabled:opacity-60 ${
                    hasMainWeight
                      ? 'bg-amber-50 border-amber-500 text-amber-950'
                      : 'bg-white border-sky-200 text-slate-800 hover:border-sky-400'
                  }`}
                >
                  {hasMainWeight ? '✓ ' : '+ '}2.70 gm
                </button>
                <button
                  type="button"
                  disabled={isAnimatingTweezers}
                  onClick={onToggleRiderWeight}
                  className={`px-3 py-2.5 rounded-lg border-2 text-[13.5px] font-bold transition-colors whitespace-nowrap disabled:opacity-60 ${
                    hasRiderWeight
                      ? 'bg-sky-100 border-sky-600 text-sky-950'
                      : 'bg-white border-sky-200 text-slate-800 hover:border-sky-400'
                  }`}
                >
                  {hasRiderWeight ? '✓ ' : '+ '}10 mg
                </button>
              </div>
            </div>
          </div>
        </section>

        <hr className="border-sky-100" />

        {/* SECTION 3: Part Spotlight Mode (যন্ত্রাংশ পরিচিতি) */}
        <section aria-labelledby="spotlight-heading">
          <h2
            id="spotlight-heading"
            className="text-[15px] font-bold text-slate-900 flex items-center gap-1.5 mb-2.5"
          >
            <Eye className="w-4 h-4 text-sky-600" />
            <span>যন্ত্রাংশ পরিচিতি (স্পটলাইট)</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {SPOTLIGHT_PARTS.map((part) => {
              const active = spotlight === part.id;
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => onSelectSpotlight(part.id)}
                  className={`px-3 py-2 rounded-lg text-[13.5px] font-bold border-2 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-sky-600 text-white border-sky-700'
                      : 'bg-[#f8fbff] text-slate-800 border-sky-200 hover:border-sky-400 hover:text-slate-950'
                  }`}
                >
                  {part.shortLabel}
                </button>
              );
            })}
          </div>
        </section>

        <hr className="border-sky-100" />

        {/* SECTION 4: Quick Switch to Complete Observation Table & Result Module */}
        <section>
          <button
            type="button"
            onClick={() =>
              onSelectModule(activeModule === 'report' ? 'simulation' : 'report')
            }
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 text-[14px] font-bold transition-colors ${
              activeModule === 'report'
                ? 'bg-slate-900 border-slate-900 text-white'
                : trueMass !== null
                  ? 'bg-emerald-600 hover:bg-emerald-700 border-emerald-700 text-white'
                  : 'bg-[#edf5ff] hover:bg-sky-100 border-sky-300 text-sky-950'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span>
                {activeModule === 'report'
                  ? 'নিক্তি সিমুলেশনে ফিরুন'
                  : 'সম্পূর্ণ ছক, হিসাব ও ফলাফল'}
              </span>
            </span>
            <span className="font-mono text-xs shrink-0">
              {trueMass !== null ? `${trueMass.toFixed(4)} gm` : `${completedCount}/৩`}
            </span>
          </button>
        </section>
      </div>
    </aside>
  );
};
