import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ExperimentStageId, StageRecord } from '../types/lab';
import { STAGE_ORDER, STAGE_PRESETS, formatNum } from '../data/experimentData';

interface LiveOscillationCardProps {
  activeStage: ExperimentStageId | null;
  stageRecords: Record<ExperimentStageId, StageRecord>;
  isKnobOn: boolean;
  onOpenReportModule: () => void;
}

export const LiveOscillationCard: React.FC<LiveOscillationCardProps> = ({
  activeStage,
  stageRecords,
  isKnobOn,
  onOpenReportModule,
}) => {
  const currentRecord = activeStage ? stageRecords[activeStage] : null;
  const activePreset = activeStage ? STAGE_PRESETS[activeStage] : null;

  const leftCount = currentRecord?.leftReadings.length ?? 0;
  const rightCount = currentRecord?.rightReadings.length ?? 0;
  const totalCaptured = leftCount + rightCount;

  const completedStagesCount = STAGE_ORDER.filter(
    (id) => stageRecords[id].completed
  ).length;
  const allCompleted = completedStagesCount === 3;

  return (
    <div className="w-full shrink-0 rounded-2xl bg-white border border-sky-200 shadow-md shadow-sky-900/8 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-sky-100 bg-[#edf5ff]">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="text-sm font-bold text-slate-900 whitespace-nowrap">
            দোলন পাঠ ও স্থির বিন্দু ছক
          </h2>
        </div>
        <span className="text-xs font-bold text-sky-700 tabular-nums whitespace-nowrap">
          {activePreset
            ? `${activePreset.stepNumber} (${activePreset.symbol}) · ${totalCaptured}/৬ পাঠ`
            : 'মুক্ত পর্যবেক্ষণ'}
        </span>
      </div>

      {/* Live 3 Left (x) & 3 Right (y) Turning Point Recorder */}
      <div className="p-3 space-y-2 bg-white">
        {/* Left Turning Points: x1, x2, x3 -> Avg x */}
        <div className="rounded-xl bg-[#f4f9ff] border border-sky-100 px-3 py-2">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[13px] font-bold text-sky-900">
              বাম প্রান্তের ৩টি পাঠ (x₁, x₂, x₃)
            </span>
            <span className="text-[13px] font-bold text-sky-800 font-mono tabular-nums">
              গড় x = {formatNum(currentRecord?.avgLeft ?? null, 1)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
            {[0, 1, 2].map((idx) => {
              const val = currentRecord?.leftReadings[idx];
              const isNext =
                isKnobOn &&
                currentRecord &&
                !currentRecord.completed &&
                leftCount === idx &&
                leftCount === rightCount;
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between px-2.5 py-1 rounded-lg border text-sm transition-colors ${
                    val !== undefined
                      ? 'bg-sky-600 text-white border-sky-700 font-bold'
                      : isNext
                        ? 'bg-sky-50 text-sky-800 border-sky-400 font-semibold'
                        : 'bg-white text-slate-400 border-sky-100'
                  }`}
                >
                  <span className="text-[11px] opacity-85">x{idx + 1}</span>
                  <span>{val !== undefined ? val : '—'}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Turning Points: y1, y2, y3 -> Avg y */}
        <div className="rounded-xl bg-[#fffbf2] border border-amber-200/80 px-3 py-2">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[13px] font-bold text-amber-900">
              ডান প্রান্তের ৩টি পাঠ (y₁, y₂, y₃)
            </span>
            <span className="text-[13px] font-bold text-amber-800 font-mono tabular-nums">
              গড় y = {formatNum(currentRecord?.avgRight ?? null, 1)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
            {[0, 1, 2].map((idx) => {
              const val = currentRecord?.rightReadings[idx];
              const isNext =
                isKnobOn &&
                currentRecord &&
                !currentRecord.completed &&
                rightCount === idx &&
                leftCount > rightCount;
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-between px-2.5 py-1 rounded-lg border text-sm transition-colors ${
                    val !== undefined
                      ? 'bg-amber-600 text-white border-amber-700 font-bold'
                      : isNext
                        ? 'bg-amber-50 text-amber-900 border-amber-400 font-semibold'
                        : 'bg-white text-slate-400 border-amber-100'
                  }`}
                >
                  <span className="text-[11px] opacity-85">y{idx + 1}</span>
                  <span>{val !== undefined ? val : '—'}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Computed Resting Point for Active Stage */}
        <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200">
          <span className="text-[13px] font-bold text-emerald-950">
            স্থির বিন্দু = ½ (গড় x + গড় y)
          </span>
          <span className="text-[15px] font-mono font-bold text-emerald-700 tabular-nums">
            {currentRecord
              ? `${currentRecord.symbol} = ${formatNum(currentRecord.restingPoint, 1)}`
              : '—'}
          </span>
        </div>

        {/* Compact 3-Stage Resting Point Overview + Jump to Complete Report Module */}
        <div className="pt-1.5 border-t border-sky-100">
          <div className="grid grid-cols-3 gap-2 mb-2 font-mono tabular-nums">
            {STAGE_ORDER.map((id) => {
              const rec = stageRecords[id];
              const active = activeStage === id;
              return (
                <div
                  key={id}
                  className={`px-2 py-1 rounded-lg border text-center ${
                    rec.completed
                      ? 'bg-emerald-50/70 border-emerald-300 text-emerald-900'
                      : active
                        ? 'bg-sky-50 border-sky-400 text-sky-900'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <div className="text-[11px] font-sans font-bold">
                    {STAGE_PRESETS[id].stepNumber} ({rec.symbol})
                  </div>
                  <div className="text-[13px] font-bold">
                    {formatNum(rec.restingPoint, 1)}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenReportModule}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[13px] font-bold transition-colors ${
              allCompleted
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                : 'bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-300'
            }`}
          >
            {allCompleted && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>
              {allCompleted
                ? 'পরীক্ষণ সম্পন্ন! সম্পূর্ণ ছক, হিসাব ও ফলাফল দেখুন'
                : `সম্পূর্ণ ছক, হিসাব ও ফলাফল দেখুন (${completedStagesCount}/৩)`}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
