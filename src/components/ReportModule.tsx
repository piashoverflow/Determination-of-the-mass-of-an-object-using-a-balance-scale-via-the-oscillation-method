import React from 'react';
import { ArrowLeft, CheckCircle2, Play, RotateCcw, Award, Calculator, Table2 } from 'lucide-react';
import { ExperimentStageId, StageRecord } from '../types/lab';
import {
  PHYSICS_CONSTANTS,
  STAGE_ORDER,
  STAGE_PRESETS,
  computeTrueMass,
  formatNum,
} from '../data/experimentData';

interface ReportModuleProps {
  activeStage: ExperimentStageId | null;
  stageRecords: Record<ExperimentStageId, StageRecord>;
  isAnimatingTweezers: boolean;
  onRunStageFromReport: (stageId: ExperimentStageId) => void;
  onBackToSimulation: () => void;
  onResetAll: () => void;
}

export const ReportModule: React.FC<ReportModuleProps> = ({
  activeStage,
  stageRecords,
  isAnimatingTweezers,
  onRunStageFromReport,
  onBackToSimulation,
  onResetAll,
}) => {
  const P = stageRecords.stage1.restingPoint;
  const Q = stageRecords.stage2.restingPoint;
  const R = stageRecords.stage3.restingPoint;
  const trueMass = computeTrueMass(P, Q, R, PHYSICS_CONSTANTS.MAIN_WEIGHT_GM);

  const qMinusP = Q !== null && P !== null ? Q - P : null;
  const qMinusR = Q !== null && R !== null ? Q - R : null;
  const denom = qMinusR !== null ? qMinusR * 100 : null;
  const correction =
    qMinusP !== null && denom !== null && Math.abs(denom) > 1e-6
      ? qMinusP / denom
      : null;

  const completedCount = STAGE_ORDER.filter((id) => stageRecords[id].completed).length;
  const isExperimentComplete = P !== null && Q !== null && R !== null && trueMass !== null;

  return (
    <div className="flex-1 overflow-y-auto lab-scroll p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-[#f2f8ff] via-[#eaf4ff] to-[#dfeeff]">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Module Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              সম্পূর্ণ পর্যবেক্ষণ ছক, হিসাব ও ফলাফল
            </h2>
            <p className="text-sm font-medium text-slate-600 mt-0.5">
              পরীক্ষণের প্রতিটি ধাপের পাঠ পরিবর্তনের সাথে সাথে নিচের ছক, হিসাব ও ফলাফল স্বয়ংক্রিয়ভাবে হালনাগাদ হয়।
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToSimulation}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>সিমুলেশনে ফিরুন</span>
            </button>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-sky-50 text-slate-800 border border-sky-200 text-sm font-bold transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              <span>নতুন করে শুরু</span>
            </button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* PART 1: COMPLETE DYNAMIC OBSERVATION TABLE (সম্পূর্ণ পর্যবেক্ষণ ছক)  */}
        {/* ================================================================= */}
        <section className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-sky-100 bg-[#edf5ff] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Table2 className="w-5 h-5 text-sky-700" />
              <h3 className="text-base font-bold text-slate-900">
                ১. সম্পূর্ণ পর্যবেক্ষণ ছক (দোলন পাঠ ও স্থির বিন্দু নির্ণয়)
              </h3>
            </div>
            <span className="text-sm font-bold text-sky-800 tabular-nums">
              সম্পন্ন ধাপ: {completedCount} / ৩
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm tabular-nums border-collapse">
              <thead>
                <tr className="bg-[#f5faff] text-slate-800 border-b border-sky-200">
                  <th rowSpan={2} className="py-3 px-4 text-left font-bold border-r border-sky-100">
                    পরীক্ষণের অবস্থা
                  </th>
                  <th rowSpan={2} className="py-3 px-3 text-center font-bold border-r border-sky-100">
                    স্থির বিন্দু
                  </th>
                  <th colSpan={4} className="py-2 px-3 text-center font-bold text-sky-900 bg-sky-50/70 border-r border-sky-200 border-b border-sky-100">
                    বাম প্রান্তের পাঠ (৩টি) ও গড় (x)
                  </th>
                  <th colSpan={4} className="py-2 px-3 text-center font-bold text-amber-900 bg-amber-50/70 border-r border-sky-200 border-b border-sky-100">
                    ডান প্রান্তের পাঠ (৩টি) ও গড় (y)
                  </th>
                  <th rowSpan={2} className="py-3 px-4 text-center font-bold text-emerald-900 bg-emerald-50/60 border-r border-sky-100">
                    স্থির বিন্দু<br />
                    <span className="text-xs font-mono font-semibold">½ (x + y)</span>
                  </th>
                  <th rowSpan={2} className="py-3 px-3 text-center font-bold">
                    পুনঃপাঠ
                  </th>
                </tr>
                <tr className="bg-[#f8fbff] text-xs font-bold text-slate-700 border-b border-sky-200 font-mono">
                  <th className="py-2 px-2 text-center border-r border-sky-100">x₁</th>
                  <th className="py-2 px-2 text-center border-r border-sky-100">x₂</th>
                  <th className="py-2 px-2 text-center border-r border-sky-100">x₃</th>
                  <th className="py-2 px-2.5 text-center text-sky-800 bg-sky-50/80 border-r border-sky-200 font-sans">
                    গড় x
                  </th>
                  <th className="py-2 px-2 text-center border-r border-sky-100">y₁</th>
                  <th className="py-2 px-2 text-center border-r border-sky-100">y₂</th>
                  <th className="py-2 px-2 text-center border-r border-sky-100">y₃</th>
                  <th className="py-2 px-2.5 text-center text-amber-800 bg-amber-50/80 border-r border-sky-200 font-sans">
                    গড় y
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100">
                {STAGE_ORDER.map((id) => {
                  const preset = STAGE_PRESETS[id];
                  const rec = stageRecords[id];
                  const isCurrent = activeStage === id;

                  return (
                    <tr
                      key={id}
                      className={
                        rec.completed
                          ? 'bg-white hover:bg-sky-50/40 transition-colors'
                          : isCurrent
                            ? 'bg-sky-50/70'
                            : 'bg-white'
                      }
                    >
                      <td className="py-3.5 px-4 border-r border-sky-100">
                        <div className="font-bold text-slate-900">{preset.stepNumber}</div>
                        <div className="text-xs font-medium text-slate-600 mt-0.5">
                          {preset.conditionLabel}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-center font-mono font-bold text-base text-sky-700 border-r border-sky-100">
                        {rec.symbol}
                      </td>

                      {/* x1, x2, x3 */}
                      {[0, 1, 2].map((idx) => (
                        <td
                          key={`x-${idx}`}
                          className="py-3.5 px-2 text-center font-mono font-semibold text-slate-800 border-r border-sky-100"
                        >
                          {rec.leftReadings[idx] !== undefined ? rec.leftReadings[idx] : '—'}
                        </td>
                      ))}
                      <td className="py-3.5 px-2.5 text-center font-mono font-bold text-sky-900 bg-sky-50/50 border-r border-sky-200">
                        {formatNum(rec.avgLeft, 1)}
                      </td>

                      {/* y1, y2, y3 */}
                      {[0, 1, 2].map((idx) => (
                        <td
                          key={`y-${idx}`}
                          className="py-3.5 px-2 text-center font-mono font-semibold text-slate-800 border-r border-sky-100"
                        >
                          {rec.rightReadings[idx] !== undefined ? rec.rightReadings[idx] : '—'}
                        </td>
                      ))}
                      <td className="py-3.5 px-2.5 text-center font-mono font-bold text-amber-900 bg-amber-50/50 border-r border-sky-200">
                        {formatNum(rec.avgRight, 1)}
                      </td>

                      {/* Resting Point */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-base text-emerald-800 bg-emerald-50/40 border-r border-sky-100">
                        {rec.restingPoint !== null ? (
                          <span>
                            {rec.symbol} = {rec.restingPoint.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-slate-400 font-normal">—</span>
                        )}
                      </td>

                      {/* Run / Re-run Action */}
                      <td className="py-3.5 px-3 text-center">
                        <button
                          type="button"
                          disabled={isAnimatingTweezers}
                          onClick={() => onRunStageFromReport(id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-300 text-xs font-bold transition-colors whitespace-nowrap disabled:opacity-50"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>{rec.completed ? 'পুনরায় নিন' : 'পাঠ নিন'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* ================================================================= */}
        {/* PART 2: STEP-BY-STEP CALCULATION (হিসাব — directly below table)   */}
        {/* ================================================================= */}
        <section className="rounded-2xl bg-white border border-sky-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-sky-100 bg-[#edf5ff] flex items-center gap-2">
            <Calculator className="w-5 h-5 text-sky-700" />
            <h3 className="text-base font-bold text-slate-900">
              ২. হিসাব ও সূত্রের প্রয়োগ
            </h3>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Given Data Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
              <div className="p-3 rounded-xl bg-[#f5faff] border border-sky-200">
                <div className="text-xs font-sans font-bold text-slate-600">
                  প্রমাণ ওজন (W)
                </div>
                <div className="text-lg font-bold text-slate-900 mt-0.5">2.70 gm</div>
              </div>
              <div className="p-3 rounded-xl bg-[#f5faff] border border-sky-200">
                <div className="text-xs font-sans font-bold text-slate-600">
                  খালি পাল্লার স্থির বিন্দু (P)
                </div>
                <div className="text-lg font-bold text-sky-800 mt-0.5">
                  {formatNum(P, 1)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#f5faff] border border-sky-200">
                <div className="text-xs font-sans font-bold text-slate-600">
                  W ওজনে স্থির বিন্দু (Q)
                </div>
                <div className="text-lg font-bold text-sky-800 mt-0.5">
                  {formatNum(Q, 1)}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#f5faff] border border-sky-200">
                <div className="text-xs font-sans font-bold text-slate-600">
                  W + 10 mg ওজনে (R)
                </div>
                <div className="text-lg font-bold text-sky-800 mt-0.5">
                  {formatNum(R, 1)}
                </div>
              </div>
            </div>

            {/* Symbolic Equation + Dynamic Step-by-Step Substitution */}
            <div className="rounded-xl bg-[#f8fbff] border border-sky-200 p-5 space-y-4">
              <div className="text-sm font-bold text-slate-800">
                আমরা জানি, বস্তুর প্রকৃত ভর নির্ণয়ের সূত্র:
              </div>

              {/* Formula Row */}
              <div className="flex items-center justify-center py-3 px-4 rounded-xl bg-white border border-sky-200 font-mono text-base sm:text-lg text-slate-900">
                <span className="italic font-bold text-sky-700 mr-2">Wₜ</span>
                <span className="mr-2">=</span>
                <span className="italic font-bold mr-2">W</span>
                <span className="mr-2.5">+</span>
                <span className="inline-flex flex-col items-center leading-tight">
                  <span className="px-2 pb-1 border-b-2 border-slate-700 font-bold">
                    Q − P
                  </span>
                  <span className="px-2 pt-1 font-bold">(Q − R) × 100</span>
                </span>
                <span className="ml-2.5 font-semibold text-slate-600">gm</span>
              </div>

              {/* Substitution Steps */}
              {isExperimentComplete && qMinusP !== null && qMinusR !== null && denom !== null && correction !== null ? (
                <div className="space-y-3 pt-2 font-mono tabular-nums text-sm sm:text-base text-slate-900">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="font-bold text-sky-800">Wₜ = 2.7 +</span>
                    <span className="inline-flex flex-col items-center leading-tight">
                      <span className="px-2 pb-0.5 border-b-2 border-slate-600 font-bold">
                        {Q.toFixed(1)} − {P.toFixed(1)}
                      </span>
                      <span className="px-2 pt-0.5 font-bold">
                        ({Q.toFixed(1)} − {R.toFixed(1)}) × 100
                      </span>
                    </span>
                    <span className="text-slate-600">gm</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="font-bold text-sky-800">= 2.7 +</span>
                    <span className="inline-flex flex-col items-center leading-tight">
                      <span className="px-2 pb-0.5 border-b-2 border-slate-600 font-bold">
                        {qMinusP.toFixed(1)}
                      </span>
                      <span className="px-2 pt-0.5 font-bold">
                        ({qMinusR.toFixed(1)}) × 100
                      </span>
                    </span>
                    <span className="font-bold text-slate-700">
                      = 2.7 + ({qMinusP.toFixed(1)} / {denom.toFixed(0)})
                    </span>
                  </div>

                  <div className="text-center font-bold text-slate-900">
                    = 2.7 {correction >= 0 ? '+' : '−'} {Math.abs(correction).toFixed(4)} gm
                  </div>

                  <div className="text-center text-lg sm:text-xl font-bold text-emerald-700">
                    ∴ Wₜ = {trueMass.toFixed(4)} gm
                  </div>
                </div>
              ) : (
                <div className="text-sm font-medium text-slate-600 text-center py-2">
                  উপরের ছকে ৩টি ধাপের মান (P, Q এবং R) সম্পূর্ণ হলে ধাপে ধাপে হিসাব এখানে স্বয়ংক্রিয়ভাবে দেখানো হবে।
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ================================================================= */}
        {/* PART 3: RESULT SECTION (ফলাফল — directly below Calculation)       */}
        {/* ================================================================= */}
        <section
          className={`rounded-2xl border shadow-sm overflow-hidden transition-colors ${
            isExperimentComplete
              ? 'bg-emerald-50 border-emerald-400'
              : 'bg-white border-sky-200'
          }`}
        >
          <div
            className={`px-5 py-3.5 border-b flex items-center justify-between gap-2 ${
              isExperimentComplete
                ? 'bg-emerald-100/80 border-emerald-300'
                : 'bg-[#edf5ff] border-sky-100'
            }`}
          >
            <div className="flex items-center gap-2">
              <Award
                className={`w-5 h-5 ${
                  isExperimentComplete ? 'text-emerald-800' : 'text-sky-700'
                }`}
              />
              <h3 className="text-base font-bold text-slate-900">
                ৩. ফলাফল (Result)
              </h3>
            </div>
            <span
              className={`text-xs font-bold ${
                isExperimentComplete ? 'text-emerald-800' : 'text-slate-600'
              }`}
            >
              {isExperimentComplete ? 'পরীক্ষণ সম্পন্ন' : 'পরীক্ষণ চলমান'}
            </span>
          </div>

          <div className="p-5 sm:p-6">
            {isExperimentComplete ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>চূড়ান্ত ফলাফল নির্ণীত হয়েছে</span>
                  </div>
                  <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                    রাসায়নিক নিক্তির সাহায্যে দোলন পদ্ধতিতে নির্ণীত প্রদত্ত অজানা বস্তুটির প্রকৃত ভর ={' '}
                    <span className="font-mono text-emerald-800">
                      {trueMass.toFixed(4)} gm
                    </span>
                    ।
                  </p>
                </div>

                <div className="shrink-0 px-5 py-3.5 rounded-xl bg-white border-2 border-emerald-500 text-center shadow-xs">
                  <div className="text-xs font-bold text-emerald-800">
                    প্রকৃত ভর (Wₜ)
                  </div>
                  <div className="text-2xl font-mono font-bold text-emerald-700 tabular-nums mt-0.5">
                    {trueMass.toFixed(4)} gm
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm sm:text-base font-semibold text-slate-700 leading-relaxed">
                  পরীক্ষণটি শেষ হলে (ধাপ ১, ধাপ ২ ও ধাপ ৩-এর পাঠ গ্রহণ সম্পন্ন হলে) চূড়ান্ত ফলাফল স্বয়ংক্রিয়ভাবে এখানে চলে আসবে।
                </p>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {STAGE_ORDER.filter((id) => !stageRecords[id].completed).map((id) => (
                    <button
                      key={id}
                      type="button"
                      disabled={isAnimatingTweezers}
                      onClick={() => onRunStageFromReport(id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{STAGE_PRESETS[id].stepNumber} সম্পন্ন করুন</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
