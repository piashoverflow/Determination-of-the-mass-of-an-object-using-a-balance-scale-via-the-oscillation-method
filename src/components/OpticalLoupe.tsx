import React from 'react';
import { TurningPointEvent } from '../types/lab';
import { formatNum } from '../data/experimentData';

interface OpticalLoupeProps {
  needleRef: React.RefObject<SVGGElement | null>;
  liveReadingTextRef: React.RefObject<HTMLSpanElement | null>;
  turningPoints: TurningPointEvent[];
  latestFlashId: number | null;
  restingPoint: number | null;
  activeSymbol: 'P' | 'Q' | 'R' | null;
  isKnobOn: boolean;
  isOverloaded: boolean;
}

const VIEW_W = 420;
const VIEW_H = 158;
const PAD_X = 22;
const SCALE_W = VIEW_W - PAD_X * 2; // 376px -> 18.8px per division (large & ultra-readable)

/**
 * Maps scale reading v (20 on LEFT -> 0 on RIGHT) to SVG X coordinate.
 */
export function scaleValueToLoupeX(v: number): number {
  const clamped = Math.max(0, Math.min(20, v));
  return PAD_X + ((20 - clamped) / 20) * SCALE_W;
}

export const OpticalLoupe: React.FC<OpticalLoupeProps> = ({
  needleRef,
  liveReadingTextRef,
  turningPoints,
  latestFlashId,
  restingPoint,
  activeSymbol,
  isKnobOn,
  isOverloaded,
}) => {
  const leftPeaks = turningPoints.filter((tp) => tp.side === 'left');
  const rightPeaks = turningPoints.filter((tp) => tp.side === 'right');
  const latestLeft = leftPeaks[leftPeaks.length - 1] ?? null;
  const latestRight = rightPeaks[rightPeaks.length - 1] ?? null;

  // Build tick marks from 0 to 20 in 0.5 increments
  const ticks = [];
  for (let i = 0; i <= 40; i++) {
    const v = i * 0.5;
    const x = scaleValueToLoupeX(v);
    const isInt = i % 2 === 0;
    const isMajor = isInt && v % 5 === 0;
    const isCenter = v === 10;
    ticks.push({ v, x, isInt, isMajor, isCenter });
  }

  return (
    <div className="w-full shrink-0 rounded-2xl bg-white border border-sky-200 shadow-md shadow-sky-900/8 overflow-hidden">
      {/* Crisp Light-Blue Header */}
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-sky-100 bg-[#edf5ff]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-bold text-slate-900 whitespace-nowrap">
            সূচক স্কেল জুম ভিউ
          </span>
          <span className="text-xs text-sky-700 font-mono font-bold whitespace-nowrap">
            5× জুম
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[15px] font-mono tabular-nums whitespace-nowrap">
          <span className="text-slate-700 font-sans text-xs font-semibold">বর্তমান পাঠ:</span>
          <span
            ref={liveReadingTextRef}
            className="text-sky-700 font-bold min-w-[42px] text-right"
          >
            10.0
          </span>
        </div>
      </div>

      {/* Large Magnified Optical Lens Viewport */}
      <div className="relative px-2.5 pt-2.5 pb-2 bg-[#f8fbff]">
        <div className="relative rounded-xl border-2 border-sky-300/90 bg-[#fffdf7] overflow-hidden shadow-inner">
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="w-full h-[138px] sm:h-[146px] block"
            aria-label="সূচক কাঁটা ও স্কেলের বর্ধিত দৃশ্য"
          >
            <defs>
              <linearGradient id="loupeIvoryBg" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fffef9" />
                <stop offset="65%" stopColor="#f8f2e2" />
                <stop offset="100%" stopColor="#ece1c6" />
              </linearGradient>
              <linearGradient id="loupeLensSheen" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
                <stop offset="30%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="100%" stopColor="#0c4a6e" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            {/* Warm Ivory Scale Backdrop */}
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="url(#loupeIvoryBg)" />

            {/* Clear Side Direction Hints */}
            <text
              x="14"
              y="18"
              fontSize="11"
              fontWeight="700"
              fill="#0369a1"
              fontFamily="Hind Siliguri, sans-serif"
            >
              ← বাম প্রান্ত (২০)
            </text>
            <text
              x={VIEW_W - 14}
              y="18"
              textAnchor="end"
              fontSize="11"
              fontWeight="700"
              fill="#b45309"
              fontFamily="Hind Siliguri, sans-serif"
            >
              ডান প্রান্ত (০) →
            </text>

            {/* Horizontal Scale Base Line */}
            <line
              x1={PAD_X - 6}
              y1="82"
              x2={VIEW_W - PAD_X + 6}
              y2="82"
              stroke="#1e293b"
              strokeWidth="1.5"
            />

            {/* Precision Graduations (20 to 0 with clear integer labels) */}
            {ticks.map((t) => {
              const tickH = t.isCenter ? 32 : t.isMajor ? 27 : t.isInt ? 17 : 9;
              return (
                <g key={t.v}>
                  <line
                    x1={t.x}
                    y1={82}
                    x2={t.x}
                    y2={82 + tickH}
                    stroke={t.isCenter ? '#b91c1c' : '#0f172a'}
                    strokeWidth={t.isCenter ? 2.4 : t.isMajor ? 1.85 : t.isInt ? 1.25 : 0.75}
                  />
                  {t.isMajor ? (
                    <text
                      x={t.x}
                      y={128}
                      textAnchor="middle"
                      fontSize="13.5"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="700"
                      fill={t.isCenter ? '#b91c1c' : '#0f172a'}
                    >
                      {t.v}
                    </text>
                  ) : t.isInt ? (
                    <text
                      x={t.x}
                      y={114}
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="500"
                      fill="#64748b"
                    >
                      {t.v}
                    </text>
                  ) : null}
                </g>
              );
            })}

            {/* Resting Point Reference Line (when computed) */}
            {restingPoint !== null && (
              <g>
                <line
                  x1={scaleValueToLoupeX(restingPoint)}
                  y1={28}
                  x2={scaleValueToLoupeX(restingPoint)}
                  y2={134}
                  stroke="#059669"
                  strokeWidth="2"
                  strokeDasharray="4 2.5"
                />
                <rect
                  x={Math.max(8, Math.min(VIEW_W - 60, scaleValueToLoupeX(restingPoint) - 26))}
                  y={136}
                  width="52"
                  height="17"
                  rx="4"
                  fill="#059669"
                />
                <text
                  x={Math.max(34, Math.min(VIEW_W - 34, scaleValueToLoupeX(restingPoint)))}
                  y={148}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  fill="#ffffff"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {activeSymbol ?? 'S'}={restingPoint.toFixed(1)}
                </text>
              </g>
            )}

            {/* Turning Point Peak Markers — Left (Sky Blue) */}
            {latestLeft && (
              <g>
                <line
                  x1={scaleValueToLoupeX(latestLeft.recordedValue)}
                  y1={46}
                  x2={scaleValueToLoupeX(latestLeft.recordedValue)}
                  y2={82}
                  stroke="#0284c7"
                  strokeWidth="2"
                  strokeDasharray="3 2"
                />
                <polygon
                  points={`${scaleValueToLoupeX(latestLeft.recordedValue)},76 ${
                    scaleValueToLoupeX(latestLeft.recordedValue) - 7
                  },63 ${scaleValueToLoupeX(latestLeft.recordedValue) + 7},63`}
                  fill="#0284c7"
                />
                {latestFlashId === latestLeft.id && (
                  <circle
                    cx={scaleValueToLoupeX(latestLeft.recordedValue)}
                    cy={78}
                    r="12"
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2.4"
                    opacity="0.75"
                  />
                )}
                <rect
                  x={Math.max(6, Math.min(VIEW_W - 62, scaleValueToLoupeX(latestLeft.recordedValue) - 28))}
                  y={28}
                  width="56"
                  height="20"
                  rx="4"
                  fill="#0284c7"
                />
                <text
                  x={Math.max(34, Math.min(VIEW_W - 34, scaleValueToLoupeX(latestLeft.recordedValue)))}
                  y={41.5}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#ffffff"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  x{latestLeft.index}={latestLeft.recordedValue}
                </text>
              </g>
            )}

            {/* Turning Point Peak Markers — Right (Amber) */}
            {latestRight && (
              <g>
                <line
                  x1={scaleValueToLoupeX(latestRight.recordedValue)}
                  y1={46}
                  x2={scaleValueToLoupeX(latestRight.recordedValue)}
                  y2={82}
                  stroke="#d97706"
                  strokeWidth="2"
                  strokeDasharray="3 2"
                />
                <polygon
                  points={`${scaleValueToLoupeX(latestRight.recordedValue)},76 ${
                    scaleValueToLoupeX(latestRight.recordedValue) - 7
                  },63 ${scaleValueToLoupeX(latestRight.recordedValue) + 7},63`}
                  fill="#d97706"
                />
                {latestFlashId === latestRight.id && (
                  <circle
                    cx={scaleValueToLoupeX(latestRight.recordedValue)}
                    cy={78}
                    r="12"
                    fill="none"
                    stroke="#d97706"
                    strokeWidth="2.4"
                    opacity="0.75"
                  />
                )}
                <rect
                  x={Math.max(6, Math.min(VIEW_W - 62, scaleValueToLoupeX(latestRight.recordedValue) - 28))}
                  y={28}
                  width="56"
                  height="20"
                  rx="4"
                  fill="#d97706"
                />
                <text
                  x={Math.max(34, Math.min(VIEW_W - 34, scaleValueToLoupeX(latestRight.recordedValue)))}
                  y={41.5}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#ffffff"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  y{latestRight.index}={latestRight.recordedValue}
                </text>
              </g>
            )}

            {/* 60fps Ref-Driven Magnified Pointer Needle Tip */}
            <g ref={needleRef} transform={`translate(${scaleValueToLoupeX(10)}, 0)`}>
              {/* Soft shadow behind needle */}
              <polygon points="-5,0 6.5,0 1.8,94 -0.5,94" fill="#0f172a" opacity="0.16" />
              {/* Tapered Metallic Pointer Tip */}
              <polygon
                points="-4.5,0 4.5,0 1.6,90 0,102 -1.6,90"
                fill="#0f172a"
                stroke="#334155"
                strokeWidth="0.7"
              />
              {/* Crisp high-contrast crimson-amber spine highlight */}
              <line x1="0" y1="0" x2="0" y2="95" stroke="#dc2626" strokeWidth="1.4" />
            </g>

            {/* Subtle Curved Glass Lens Highlight */}
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="url(#loupeLensSheen)" pointerEvents="none" />
          </svg>
        </div>

        {/* Clean Unboxed Peak Summary Footer */}
        <div className="mt-2.5 flex items-center justify-between text-xs px-1">
          <div className="flex items-center gap-3 tabular-nums">
            <span className="text-sky-700 font-medium">
              বাম সর্বোচ্চ:{' '}
              <strong className="font-mono text-sky-900">
                {latestLeft ? formatNum(latestLeft.recordedValue, 0) : '—'}
              </strong>
            </span>
            <span className="text-sky-300" aria-hidden="true">
              ·
            </span>
            <span className="text-amber-700 font-medium">
              ডান সর্বোচ্চ:{' '}
              <strong className="font-mono text-amber-900">
                {latestRight ? formatNum(latestRight.recordedValue, 0) : '—'}
              </strong>
            </span>
          </div>
          <span
            className={`text-xs font-semibold whitespace-nowrap ${
              isOverloaded
                ? 'text-rose-600'
                : isKnobOn
                  ? 'text-emerald-700'
                  : 'text-slate-500'
            }`}
          >
            {isOverloaded ? 'অসম ভার' : isKnobOn ? 'দোলন সক্রিয়' : 'স্থির অবস্থা'}
          </span>
        </div>
      </div>
    </div>
  );
};
