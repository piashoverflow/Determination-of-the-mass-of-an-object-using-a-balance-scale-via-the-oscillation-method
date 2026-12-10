import React from 'react';
import { PHYSICS_CONSTANTS } from '../data/experimentData';
import { SpotlightPart, TweezerAnimation } from '../types/lab';

export interface BalanceSVGRefs {
  beamGroup: React.RefObject<SVGGElement | null>;
  pointerGroup: React.RefObject<SVGGElement | null>;
  leftPanGroup: React.RefObject<SVGGElement | null>;
  rightPanGroup: React.RefObject<SVGGElement | null>;
  arrestmentLiftGroup: React.RefObject<SVGGElement | null>;
  panStopsGroup: React.RefObject<SVGGElement | null>;
  knobWheelGroup: React.RefObject<SVGGElement | null>;
}

interface AnalyticalBalanceSVGProps {
  refs: BalanceSVGRefs;
  spotlight: SpotlightPart;
  isKnobOn: boolean;
  onToggleKnob: () => void;
  hasObject: boolean;
  hasMainWeight: boolean;
  hasRiderWeight: boolean;
  tweezer: TweezerAnimation | null;
  onPanClick?: (pan: 'left' | 'right') => void;
}

const CX = 410;
const PIVOT_Y_LIFTED = 158;
const BEAM_HALF_SPAN = 198;
const POINTER_LENGTH = 336;

export const AnalyticalBalanceSVG: React.FC<AnalyticalBalanceSVGProps> = ({
  refs,
  spotlight,
  isKnobOn,
  onToggleKnob,
  hasObject,
  hasMainWeight,
  hasRiderWeight,
  tweezer,
  onPanClick,
}) => {
  const op = (part: SpotlightPart | 'case') => {
    if (spotlight === 'all') return 1;
    return spotlight === part ? 1 : 0.2;
  };

  // Precompute curved ivory scale ticks from 20 (left) to 0 (right)
  const scaleTicks = [];
  for (let v = 0; v <= 20; v++) {
    // v = 20 -> +MAX_BEAM_TILT_DEG (pointer swings left: x = CX - L*sin(theta))
    const deg = ((v - 10) / 10) * PHYSICS_CONSTANTS.MAX_BEAM_TILT_DEG;
    const rad = (deg * Math.PI) / 180;
    const isMajor = v % 5 === 0;
    const isCenter = v === 10;
    const rInner = POINTER_LENGTH - (isMajor ? 10 : 5);
    const rOuter = POINTER_LENGTH + 7;
    const x1 = CX - rInner * Math.sin(rad);
    const y1 = PIVOT_Y_LIFTED + rInner * Math.cos(rad);
    const x2 = CX - rOuter * Math.sin(rad);
    const y2 = PIVOT_Y_LIFTED + rOuter * Math.cos(rad);
    const tx = CX - (POINTER_LENGTH + 18) * Math.sin(rad);
    const ty = PIVOT_Y_LIFTED + (POINTER_LENGTH + 18) * Math.cos(rad);
    scaleTicks.push({ v, x1, y1, x2, y2, tx, ty, isMajor, isCenter });
  }

  // Compute tweezer CSS transform coordinates based on targetPan & phase
  const getTweezerTransform = () => {
    if (!tweezer || !tweezer.active) {
      return 'translate(410px, -120px)';
    }
    const targetX = tweezer.targetPan === 'left' ? CX - BEAM_HALF_SPAN : CX + BEAM_HALF_SPAN;
    const restY = 446;
    if (tweezer.phase === 'entering') {
      return `translate(${targetX}px, ${restY - 125}px)`;
    }
    if (tweezer.phase === 'placing') {
      return `translate(${targetX}px, ${restY}px)`;
    }
    return `translate(${targetX + (tweezer.targetPan === 'left' ? -55 : 55)}px, ${restY - 135}px)`;
  };

  const showTweezerItem =
    tweezer?.active &&
    ((tweezer.action === 'place' && tweezer.phase !== 'retracting') ||
      (tweezer.action === 'remove' && tweezer.phase !== 'entering'));

  return (
    <svg
      viewBox="0 0 820 670"
      className="w-full h-full max-h-[calc(100vh-110px)] select-none"
      role="img"
      aria-label="রাসায়নিক নিক্তির ইন্টারঅ্যাক্টিভ চিত্র"
    >
      <defs>
        {/* Soft Bright Light-Blue Studio Halo behind cabinet */}
        <radialGradient id="studioGlow" cx="50%" cy="44%" r="54%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#dbeafe" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#eef6ff" stopOpacity="0" />
        </radialGradient>

        {/* Rich Metallic Brass Gradients */}
        <linearGradient id="brassHorizontal" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="18%" stopColor="#d97706" />
          <stop offset="35%" stopColor="#fcd34d" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="68%" stopColor="#fde68a" />
          <stop offset="85%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>

        <linearGradient id="brassVertical" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="22%" stopColor="#f59e0b" />
          <stop offset="55%" stopColor="#d97706" />
          <stop offset="85%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>

        <linearGradient id="brassPillar" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#78350f" />
          <stop offset="24%" stopColor="#d97706" />
          <stop offset="44%" stopColor="#fde68a" />
          <stop offset="62%" stopColor="#f59e0b" />
          <stop offset="85%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#5c2808" />
        </linearGradient>

        {/* Brushed Stainless Steel Gradients for Pans */}
        <linearGradient id="steelPan" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="18%" stopColor="#94a3b8" />
          <stop offset="38%" stopColor="#f1f5f9" />
          <stop offset="55%" stopColor="#cbd5e1" />
          <stop offset="78%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>

        <linearGradient id="steelBow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="50%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>

        {/* Dark Mahogany Wood Cabinet Gradients */}
        <linearGradient id="mahoganyDark" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4c2313" />
          <stop offset="35%" stopColor="#36170b" />
          <stop offset="80%" stopColor="#260f07" />
          <stop offset="100%" stopColor="#1a0904" />
        </linearGradient>

        <linearGradient id="mahoganyFrame" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#291108" />
          <stop offset="35%" stopColor="#4a2212" />
          <stop offset="65%" stopColor="#38180c" />
          <stop offset="100%" stopColor="#1e0b05" />
        </linearGradient>

        {/* Ivory Scale Plate Gradient */}
        <linearGradient id="ivoryPlate" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fdfbf5" />
          <stop offset="50%" stopColor="#f5eedb" />
          <stop offset="100%" stopColor="#e5d9bc" />
        </linearGradient>

        {/* Glass Enclosure Reflection on Light Studio */}
        <linearGradient id="glassReflection" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
          <stop offset="28%" stopColor="#e0f2fe" stopOpacity="0.08" />
          <stop offset="48%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="54%" stopColor="#bae6fd" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.14" />
        </linearGradient>

        {/* Unknown Object Metallic Copper-Bronze Specimen */}
        <linearGradient id="objectBronze" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7c2d12" />
          <stop offset="28%" stopColor="#ea580c" />
          <stop offset="50%" stopColor="#fdba74" />
          <stop offset="72%" stopColor="#c2410c" />
          <stop offset="100%" stopColor="#431407" />
        </linearGradient>

        {/* Aluminum 10mg Weight Foil */}
        <linearGradient id="silverFoil" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="45%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>

        {/* Soft Studio Shadow Filter */}
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1e3a5f" floodOpacity="0.18" />
        </filter>

        <filter id="spotlightGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#0284c7" floodOpacity="0.45" />
        </filter>

        <linearGradient id="benchSurface" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#dbeafe" />
          <stop offset="100%" stopColor="#bfdbfe" />
        </linearGradient>
      </defs>

      {/* Studio Background Spotlight & Lab Bench */}
      <ellipse cx={CX} cy={310} rx={390} ry={290} fill="url(#studioGlow)" />
      <rect x="20" y="644" width="780" height="24" rx="4" fill="url(#benchSurface)" opacity="0.95" />
      <line x1="20" y1="644" x2="800" y2="644" stroke="#93c5fd" strokeWidth="1.2" />

      {/* ===================================================================== */}
      {/* 1. GLASS CABINET BACKDROP, WOODEN FRAME & LEVELING BASE               */}
      {/* ===================================================================== */}
      <g
        style={{ opacity: op('case'), transition: 'opacity 320ms ease' }}
        filter="url(#softShadow)"
      >
        {/* Cabinet Interior Recessed Backboard (Airy Light Blue Glass) */}
        <rect
          x="84"
          y="46"
          width="652"
          height="516"
          fill="#f4f9ff"
          fillOpacity="0.88"
          stroke="#bae6fd"
          strokeWidth="1"
        />

        {/* Subtle Inner Perspective Lines of the Glass Box */}
        <line x1="110" y1="66" x2="710" y2="66" stroke="#93c5fd" strokeWidth="0.9" strokeOpacity="0.65" />
        <line x1="110" y1="66" x2="110" y2="544" stroke="#93c5fd" strokeWidth="0.9" strokeOpacity="0.55" />
        <line x1="710" y1="66" x2="710" y2="544" stroke="#93c5fd" strokeWidth="0.9" strokeOpacity="0.55" />
        <line x1="84" y1="46" x2="110" y2="66" stroke="#93c5fd" strokeWidth="0.9" strokeOpacity="0.55" />
        <line x1="736" y1="46" x2="710" y2="66" stroke="#93c5fd" strokeWidth="0.9" strokeOpacity="0.55" />
        <line x1="84" y1="562" x2="110" y2="544" stroke="#93c5fd" strokeWidth="0.9" strokeOpacity="0.55" />
        <line x1="736" y1="562" x2="710" y2="544" stroke="#93c5fd" strokeWidth="0.9" strokeOpacity="0.55" />

        {/* Inner Base Clean Marble Plate */}
        <polygon
          points="84,562 110,544 710,544 736,562"
          fill="#e2efff"
          stroke="#bfdbfe"
          strokeWidth="1"
        />

        {/* Mahogany Top Cornice & Side Wooden Posts */}
        <rect x="66" y="26" width="688" height="20" rx="3" fill="url(#mahoganyDark)" stroke="#5c2d19" strokeWidth="1" />
        <rect x="74" y="42" width="672" height="6" fill="#230e06" />
        <rect x="74" y="46" width="14" height="516" fill="url(#mahoganyFrame)" stroke="#522614" strokeWidth="0.7" />
        <rect x="732" y="46" width="14" height="516" fill="url(#mahoganyFrame)" stroke="#522614" strokeWidth="0.7" />

        {/* Brass Cabinet Corner Brackets */}
        <rect x="74" y="46" width="14" height="16" fill="url(#brassHorizontal)" opacity="0.85" />
        <rect x="732" y="46" width="14" height="16" fill="url(#brassHorizontal)" opacity="0.85" />
        <rect x="74" y="544" width="14" height="18" fill="url(#brassHorizontal)" opacity="0.85" />
        <rect x="732" y="544" width="14" height="18" fill="url(#brassHorizontal)" opacity="0.85" />

        {/* Heavy Mahogany Plinth Base */}
        <rect x="58" y="562" width="704" height="14" rx="2" fill="#462011" stroke="#62301b" strokeWidth="0.8" />
        <rect x="48" y="574" width="724" height="48" rx="4" fill="url(#mahoganyDark)" stroke="#5c2d19" strokeWidth="1" />
        <line x1="58" y1="576" x2="762" y2="576" stroke="#7c3d22" strokeWidth="1" strokeOpacity="0.5" />

        {/* Three Brass Leveling Screws (সমতলকারী স্ক্রু) */}
        {[110, 410, 710].map((lx) => (
          <g key={lx} transform={`translate(${lx}, 622)`}>
            <rect x="-7" y="0" width="14" height="10" fill="url(#brassPillar)" />
            <rect x="-18" y="8" width="36" height="8" rx="2" fill="url(#brassHorizontal)" stroke="#78350f" strokeWidth="0.7" />
            <rect x="-12" y="16" width="24" height="6" rx="2" fill="#92400e" />
            {/* Knurling lines */}
            {[-12, -6, 0, 6, 12].map((kx) => (
              <line key={kx} x1={kx} y1="9" x2={kx} y2="15" stroke="#451a03" strokeWidth="0.8" opacity="0.6" />
            ))}
          </g>
        ))}

        {/* Small Spirit Level / Plumb Detail on Base */}
        <g transform="translate(270, 550)">
          <ellipse cx="0" cy="4" rx="14" ry="5" fill="#0f172a" stroke="#b45309" strokeWidth="1.2" />
          <ellipse cx="0" cy="3.5" rx="9" ry="3" fill="#0d9488" opacity="0.45" />
          <circle cx="0" cy="3.5" r="2.2" fill="#a7f3d0" opacity="0.85" />
        </g>
      </g>

      {/* ===================================================================== */}
      {/* 2. CENTRAL BRASS PILLAR & MOVABLE ARRESTMENT COLUMN                   */}
      {/* ===================================================================== */}
      <g
        style={{
          opacity: spotlight === 'all' || spotlight === 'beam' || spotlight === 'knob' ? 1 : 0.2,
          transition: 'opacity 320ms ease',
        }}
      >
        {/* Pillar Pedestal Base */}
        <path
          d="M 378 556 L 442 556 L 434 544 L 386 544 Z"
          fill="url(#brassHorizontal)"
          stroke="#78350f"
          strokeWidth="0.8"
        />
        <rect x="394" y="528" width="32" height="16" rx="2" fill="url(#brassPillar)" stroke="#78350f" strokeWidth="0.7" />

        {/* Main Vertical Fluted Brass Pillar */}
        <rect x="401" y="176" width="18" height="354" fill="url(#brassPillar)" stroke="#78350f" strokeWidth="0.7" />
        {/* Decorative Collar Rings */}
        <rect x="397" y="454" width="26" height="7" rx="2" fill="url(#brassHorizontal)" />
        <rect x="396" y="255" width="28" height="8" rx="2" fill="url(#brassHorizontal)" />
        <rect x="395" y="176" width="30" height="10" rx="2" fill="url(#brassHorizontal)" />

        {/* Plumb Bob String & Cone beside Pillar */}
        <line x1="427" y1="186" x2="427" y2="515" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2 1" opacity="0.7" />
        <polygon points="423,515 431,515 427,528" fill="url(#brassVertical)" />
        <polygon points="424,540 430,540 427,531" fill="#d97706" opacity="0.8" />

        {/* Movable Arrestment Fork / Beam Support Cradle */}
        <g ref={refs.arrestmentLiftGroup}>
          {/* Inner Sliding Fulcrum Rod */}
          <rect x="405" y="156" width="10" height="26" fill="url(#steelBow)" stroke="#475569" strokeWidth="0.6" />
          {/* Agate Knife-Edge Plane Seat */}
          <rect x="392" y="154" width="36" height="8" rx="1.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.9" />
          {/* Arrestment Side Arms that hold beam when lowered */}
          <path
            d="M 358 182 L 358 171 L 462 171 L 462 182"
            fill="none"
            stroke="url(#brassHorizontal)"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="358" cy="171" r="3.5" fill="#fbbf24" stroke="#78350f" strokeWidth="0.7" />
          <circle cx="462" cy="171" r="3.5" fill="#fbbf24" stroke="#78350f" strokeWidth="0.7" />
        </g>
      </g>

      {/* ===================================================================== */}
      {/* 3. RETRACTABLE PAN ARRESTMENT PADS (under both pans)                  */}
      {/* ===================================================================== */}
      <g
        ref={refs.panStopsGroup}
        style={{
          opacity: spotlight === 'all' || spotlight === 'pans' || spotlight === 'knob' ? 1 : 0.2,
          transition: 'opacity 320ms ease',
        }}
      >
        {[CX - BEAM_HALF_SPAN, CX + BEAM_HALF_SPAN].map((px) => (
          <g key={px} transform={`translate(${px}, 494)`}>
            <rect x="-4" y="0" width="8" height="62" fill="url(#brassPillar)" />
            <ellipse cx="0" cy="0" rx="22" ry="5" fill="#1e293b" stroke="#d97706" strokeWidth="1.2" />
            <ellipse cx="0" cy="-1" rx="17" ry="3.5" fill="#0f766e" opacity="0.65" />
          </g>
        ))}
      </g>

      {/* ===================================================================== */}
      {/* 4. IVORY POINTER SCALE (0 to 20, center 10)                           */}
      {/* ===================================================================== */}
      <g
        style={{ opacity: op('pointer_scale'), transition: 'opacity 320ms ease' }}
        filter={spotlight === 'pointer_scale' ? 'url(#spotlightGlow)' : undefined}
      >
        {/* Brass Scale Mounting Bracket */}
        <path
          d="M 332 478 Q 410 492 488 478 L 492 522 Q 410 536 328 522 Z"
          fill="url(#brassHorizontal)"
          stroke="#78350f"
          strokeWidth="1.2"
        />
        {/* Warm White Ivory Scale Arc Plate */}
        <path
          d="M 338 483 Q 410 496 482 483 L 485 517 Q 410 530 335 517 Z"
          fill="url(#ivoryPlate)"
          stroke="#cbd5e1"
          strokeWidth="0.8"
        />

        {/* Graduations: 20 (Left) to 0 (Right) */}
        {scaleTicks.map((t) => (
          <g key={t.v}>
            <line
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.isCenter ? '#b91c1c' : '#0f172a'}
              strokeWidth={t.isCenter ? 1.8 : t.isMajor ? 1.35 : 0.85}
              strokeLinecap="round"
            />
            {t.isMajor && (
              <text
                x={t.tx}
                y={t.ty + 3}
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight={t.isCenter ? '700' : '600'}
                fill={t.isCenter ? '#b91c1c' : '#1e293b'}
              >
                {t.v}
              </text>
            )}
          </g>
        ))}
      </g>

      {/* ===================================================================== */}
      {/* 5. TRUSS-STYLE BRASS BALANCE BEAM (Rotated at 60fps via ref)          */}
      {/* ===================================================================== */}
      <g
        ref={refs.beamGroup}
        transform={`translate(${CX}, ${PIVOT_Y_LIFTED})`}
        style={{ opacity: op('beam'), transition: 'opacity 320ms ease' }}
        filter={spotlight === 'beam' ? 'url(#spotlightGlow)' : 'url(#softShadow)'}
      >
        {/* Left & Right Balancing Zero-Adjuster Screws */}
        <line x1="-224" y1="0" x2="-198" y2="0" stroke="url(#brassHorizontal)" strokeWidth="2.8" />
        <rect x="-223" y="-6.5" width="7" height="13" rx="1.5" fill="url(#brassVertical)" stroke="#78350f" strokeWidth="0.7" />
        <line x1="198" y1="0" x2="224" y2="0" stroke="url(#brassHorizontal)" strokeWidth="2.8" />
        <rect x="216" y="-6.5" width="7" height="13" rx="1.5" fill="url(#brassVertical)" stroke="#78350f" strokeWidth="0.7" />

        {/* Open-Truss Analytical Balance Beam Frame */}
        {/* Outer silhouette with cutouts simulated via stroke + internal ribs */}
        <path
          d="M -202 2 L -185 -10 L -115 -22 L -30 -28 L 30 -28 L 115 -22 L 185 -10 L 202 2 L 185 8 L 115 11 L 30 13 L -30 13 L -115 11 L -185 8 Z"
          fill="none"
          stroke="url(#brassHorizontal)"
          strokeWidth="6.5"
          strokeLinejoin="round"
        />
        {/* Crisp inner metallic highlight rim */}
        <path
          d="M -198 1 L -183 -9 L -115 -20 L -30 -26 L 30 -26 L 115 -20 L 183 -9 L 198 1"
          fill="none"
          stroke="#fef3c7"
          strokeWidth="1.2"
          opacity="0.75"
        />

        {/* Diagonal Truss Web Struts (Left & Right Symmetry) */}
        {[
          [-165, -8, -142, 9],
          [-142, 9, -112, -20],
          [-112, -20, -82, 11],
          [-82, 11, -50, -25],
          [-50, -25, -24, 12],
          [165, -8, 142, 9],
          [142, 9, 112, -20],
          [112, -20, 82, 11],
          [82, 11, 50, -25],
          [50, -25, 24, 12],
        ].map(([x1, y1, x2, y2], idx) => (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="url(#brassVertical)"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
        ))}

        {/* Rider Graduated Scale Bar along Beam Top */}
        <line x1="-175" y1="-15" x2="175" y2="-15" stroke="#fbbf24" strokeWidth="1.4" opacity="0.8" />
        {Array.from({ length: 19 }).map((_, idx) => {
          const rx = -162 + idx * 18;
          return (
            <line
              key={idx}
              x1={rx}
              y1="-17"
              x2={rx}
              y2="-12"
              stroke="#451a03"
              strokeWidth={idx === 9 ? 1.3 : 0.7}
            />
          );
        })}

        {/* Central Fulcrum Block & Agate Knife-Edge */}
        <rect x="-24" y="-29" width="48" height="43" rx="3" fill="url(#brassVertical)" stroke="#78350f" strokeWidth="1" />
        <polygon points="-9,-4 9,-4 0,9" fill="#f1f5f9" stroke="#475569" strokeWidth="0.9" />
        <circle cx="0" cy="-14" r="4" fill="#78350f" stroke="#fde68a" strokeWidth="1" />

        {/* Top Sensitivity / Gravity Adjustment Nut */}
        <line x1="0" y1="-29" x2="0" y2="-56" stroke="url(#brassPillar)" strokeWidth="3.2" />
        <rect x="-8" y="-49" width="16" height="8" rx="2" fill="url(#brassHorizontal)" stroke="#78350f" strokeWidth="0.8" />
        <circle cx="0" cy="-57" r="3.5" fill="#fde68a" stroke="#92400e" strokeWidth="0.8" />

        {/* End Stirrup Knife-Edge Blocks */}
        <rect x={-BEAM_HALF_SPAN - 6} y="-7" width="12" height="14" rx="2" fill="url(#steelBow)" stroke="#334155" strokeWidth="0.8" />
        <rect x={BEAM_HALF_SPAN - 6} y="-7" width="12" height="14" rx="2" fill="url(#steelBow)" stroke="#334155" strokeWidth="0.8" />
      </g>

      {/* ===================================================================== */}
      {/* 6. LONG VERTICAL POINTER NEEDLE (Synced at 60fps via ref)             */}
      {/* ===================================================================== */}
      <g
        ref={refs.pointerGroup}
        transform={`translate(${CX}, ${PIVOT_Y_LIFTED})`}
        style={{ opacity: op('pointer_scale'), transition: 'opacity 320ms ease' }}
        filter={spotlight === 'pointer_scale' ? 'url(#spotlightGlow)' : undefined}
      >
        {/* Brass Pointer Mounting Collar */}
        <rect x="-6" y="12" width="12" height="14" rx="2" fill="url(#brassHorizontal)" stroke="#78350f" strokeWidth="0.7" />
        {/* Long Slender Tapered Dark-Steel Needle (high contrast on light blue) */}
        <polygon
          points="-3.2,24 3.2,24 1.4,316 0,336 -1.4,316"
          fill="#1e293b"
          stroke="#0f172a"
          strokeWidth="0.8"
        />
        {/* High-Contrast Crimson Tip for Crisp Scale Reading */}
        <polygon points="-1.6,302 1.6,302 0,336" fill="#dc2626" stroke="#0f172a" strokeWidth="0.5" />
        {/* Delicate Decorative Loop near Middle */}
        <circle cx="0" cy="145" r="3.2" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.2" />
      </g>

      {/* ===================================================================== */}
      {/* 7. LEFT PAN ASSEMBLY (বাম পাল্লা + পরীক্ষণীয় বস্তু)                    */}
      {/* ===================================================================== */}
      <g
        ref={refs.leftPanGroup}
        transform={`translate(${CX - BEAM_HALF_SPAN}, ${PIVOT_Y_LIFTED})`}
        style={{ opacity: op('pans'), transition: 'opacity 320ms ease' }}
        filter={spotlight === 'pans' ? 'url(#spotlightGlow)' : undefined}
        className="cursor-pointer"
        onClick={() => onPanClick?.('left')}
      >
        {/* Stirrup & S-Hook */}
        <rect x="-8" y="-2" width="16" height="14" rx="3" fill="url(#brassHorizontal)" stroke="#78350f" strokeWidth="0.8" />
        <path d="M 0 12 L 0 28" stroke="url(#steelBow)" strokeWidth="2.6" />
        <circle cx="0" cy="30" r="4" fill="none" stroke="#cbd5e1" strokeWidth="2" />

        {/* Dual Suspension Bows */}
        <path
          d="M 0 34 C -44 76, -64 185, -62 308"
          fill="none"
          stroke="url(#steelBow)"
          strokeWidth="2.4"
        />
        <path
          d="M 0 34 C 44 76, 64 185, 62 308"
          fill="none"
          stroke="url(#steelBow)"
          strokeWidth="2.4"
        />
        {/* Center Cross-Brace */}
        <line x1="-22" y1="78" x2="22" y2="78" stroke="#94a3b8" strokeWidth="1.4" opacity="0.65" />

        {/* Concave Brushed Steel Weighing Pan */}
        <ellipse cx="0" cy="309" rx="66" ry="11" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
        <path
          d="M -66 309 Q 0 326 66 309 L 58 320 Q 0 335 -58 320 Z"
          fill="url(#steelPan)"
          stroke="#475569"
          strokeWidth="1"
        />
        <ellipse cx="0" cy="308" rx="60" ry="7.5" fill="url(#steelPan)" opacity="0.9" />

        {/* Unknown Experimental Object (পরীক্ষণীয় বস্তু) */}
        {hasObject && (
          <g transform="translate(0, 272)">
            {/* Cast shadow on pan */}
            <ellipse cx="0" cy="36" rx="22" ry="5" fill="#0f172a" opacity="0.45" />
            {/* Machined Metallic Bronze Specimen Cylinder */}
            <path
              d="M -17 8 L -17 34 A 17 5 0 0 0 17 34 L 17 8 Z"
              fill="url(#objectBronze)"
              stroke="#7c2d12"
              strokeWidth="0.9"
            />
            <ellipse cx="0" cy="8" rx="17" ry="5" fill="#fdba74" stroke="#9a3412" strokeWidth="0.8" />
            {/* Top precision lifting stem */}
            <rect x="-4" y="-1" width="8" height="9" rx="1.5" fill="url(#objectBronze)" />
            <circle cx="0" cy="-2" r="4.5" fill="#fed7aa" stroke="#9a3412" strokeWidth="0.8" />
            {/* Crisp engraved symbol */}
            <text
              x="0"
              y="26"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#fff7ed"
              fontFamily="Hind Siliguri, sans-serif"
            >
              বস্তু
            </text>
          </g>
        )}

        {/* Pan Floor Label */}
        <text
          x="0"
          y="347"
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="700"
          fill="#1e3a5f"
          fontFamily="Hind Siliguri, sans-serif"
        >
          বাম পাল্লা
        </text>
      </g>

      {/* ===================================================================== */}
      {/* 8. RIGHT PAN ASSEMBLY (ডান পাল্লা + বাটখারা 2.70 gm ও +10 mg)          */}
      {/* ===================================================================== */}
      <g
        ref={refs.rightPanGroup}
        transform={`translate(${CX + BEAM_HALF_SPAN}, ${PIVOT_Y_LIFTED})`}
        style={{ opacity: op('pans'), transition: 'opacity 320ms ease' }}
        filter={spotlight === 'pans' ? 'url(#spotlightGlow)' : undefined}
        className="cursor-pointer"
        onClick={() => onPanClick?.('right')}
      >
        {/* Stirrup & S-Hook */}
        <rect x="-8" y="-2" width="16" height="14" rx="3" fill="url(#brassHorizontal)" stroke="#78350f" strokeWidth="0.8" />
        <path d="M 0 12 L 0 28" stroke="url(#steelBow)" strokeWidth="2.6" />
        <circle cx="0" cy="30" r="4" fill="none" stroke="#cbd5e1" strokeWidth="2" />

        {/* Dual Suspension Bows */}
        <path
          d="M 0 34 C -44 76, -64 185, -62 308"
          fill="none"
          stroke="url(#steelBow)"
          strokeWidth="2.4"
        />
        <path
          d="M 0 34 C 44 76, 64 185, 62 308"
          fill="none"
          stroke="url(#steelBow)"
          strokeWidth="2.4"
        />
        <line x1="-22" y1="78" x2="22" y2="78" stroke="#94a3b8" strokeWidth="1.4" opacity="0.65" />

        {/* Concave Brushed Steel Weighing Pan */}
        <ellipse cx="0" cy="309" rx="66" ry="11" fill="#334155" stroke="#94a3b8" strokeWidth="1" />
        <path
          d="M -66 309 Q 0 326 66 309 L 58 320 Q 0 335 -58 320 Z"
          fill="url(#steelPan)"
          stroke="#475569"
          strokeWidth="1"
        />
        <ellipse cx="0" cy="308" rx="60" ry="7.5" fill="url(#steelPan)" opacity="0.9" />

        {/* Main Weight: 2.70 gm (2g Brass Weight + 500mg + 200mg fractional plates) */}
        {hasMainWeight && (
          <g transform="translate(-12, 274)">
            <ellipse cx="4" cy="34" rx="25" ry="5" fill="#0f172a" opacity="0.4" />
            {/* 2g Brass Cylindrical Standard Weight */}
            <path
              d="M -13 10 L -13 32 A 13 4 0 0 0 13 32 L 13 10 Z"
              fill="url(#brassHorizontal)"
              stroke="#78350f"
              strokeWidth="0.9"
            />
            <ellipse cx="0" cy="10" rx="13" ry="3.8" fill="#fde68a" stroke="#92400e" strokeWidth="0.7" />
            <rect x="-3.2" y="2" width="6.4" height="8" rx="1" fill="url(#brassPillar)" />
            <circle cx="0" cy="1" r="3.8" fill="#fef3c7" stroke="#92400e" strokeWidth="0.8" />
            <text
              x="0"
              y="26"
              textAnchor="middle"
              fontSize="7.5"
              fontWeight="700"
              fill="#451a03"
              fontFamily="IBM Plex Mono, monospace"
            >
              2.7g
            </text>
            {/* 500mg + 200mg Silver Fractional Plate Stack beside 2g weight */}
            <polygon points="15,27 29,27 32,33 12,33" fill="url(#silverFoil)" stroke="#475569" strokeWidth="0.7" />
            <polygon points="17,22 27,22 29,27 15,27" fill="#e2e8f0" stroke="#64748b" strokeWidth="0.6" />
          </g>
        )}

        {/* Milligram Fractional Weight: +10 mg (0.01 gm) */}
        {hasRiderWeight && (
          <g transform="translate(26, 294)">
            <ellipse cx="0" cy="14" rx="11" ry="3" fill="#0f172a" opacity="0.35" />
            {/* Bent-corner silver aluminum 10mg fractional foil */}
            <polygon
              points="-9,13 9,13 11,4 -7,4"
              fill="url(#silverFoil)"
              stroke="#38bdf8"
              strokeWidth="1.1"
            />
            {/* Turned-up corner tab for forceps */}
            <polygon points="7,4 11,4 12,-3 8,-1" fill="#f8fafc" stroke="#38bdf8" strokeWidth="0.9" />
            <text
              x="1"
              y="11"
              textAnchor="middle"
              fontSize="6.5"
              fontWeight="700"
              fill="#0f172a"
              fontFamily="IBM Plex Mono, monospace"
            >
              10mg
            </text>
          </g>
        )}

        {/* Pan Floor Label */}
        <text
          x="0"
          y="347"
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="700"
          fill="#1e3a5f"
          fontFamily="Hind Siliguri, sans-serif"
        >
          ডান পাল্লা
        </text>
      </g>

      {/* ===================================================================== */}
      {/* 9. ANIMATED LABORATORY TWEEZERS (চিমটা) FOR PLACING WEIGHTS           */}
      {/* ===================================================================== */}
      {tweezer?.active && (
        <g
          style={{
            transform: getTweezerTransform(),
            transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          filter="url(#softShadow)"
        >
          {/* Steel Forceps Arms */}
          <path
            d="M 48 -118 C 34 -74, 14 -32, 4 0"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M 55 -114 C 38 -68, 18 -28, -4 0"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          {/* Forceps Handle Joint */}
          <path
            d="M 46 -119 L 62 -136 L 68 -131 L 54 -113 Z"
            fill="#cbd5e1"
            stroke="#475569"
            strokeWidth="0.9"
          />
          {/* Gripped Item */}
          {showTweezerItem && tweezer.itemType === 'object' && (
            <g transform="translate(0, 4)">
              <rect x="-12" y="2" width="24" height="22" rx="3" fill="url(#objectBronze)" stroke="#7c2d12" strokeWidth="0.9" />
              <circle cx="0" cy="0" r="4" fill="#fed7aa" />
            </g>
          )}
          {showTweezerItem && tweezer.itemType === 'weight_2_7' && (
            <g transform="translate(0, 4)">
              <rect x="-11" y="2" width="22" height="20" rx="2" fill="url(#brassHorizontal)" stroke="#78350f" strokeWidth="0.9" />
              <circle cx="0" cy="0" r="3.5" fill="#fef3c7" />
            </g>
          )}
          {showTweezerItem && tweezer.itemType === 'weight_10mg' && (
            <g transform="translate(0, 4)">
              <polygon points="-8,10 8,10 10,2 -6,2" fill="url(#silverFoil)" stroke="#38bdf8" strokeWidth="1" />
            </g>
          )}
        </g>
      )}

      {/* ===================================================================== */}
      {/* 10. TRANSLUCENT FRONT GLASS ENCLOSURE REFLECTION OVERLAY              */}
      {/* ===================================================================== */}
      <g
        style={{ opacity: op('case'), transition: 'opacity 320ms ease', pointerEvents: 'none' }}
      >
        <rect
          x="88"
          y="48"
          width="644"
          height="512"
          fill="url(#glassReflection)"
          stroke="#7dd3fc"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        {/* Crisp diagonal window reflection bands */}
        <polygon points="108,52 175,52 115,556 92,556" fill="#ffffff" opacity="0.22" />
        <polygon points="196,52 214,52 154,556 136,556" fill="#ffffff" opacity="0.14" />
        {/* Front Glass Sliding Sash Handle Bar */}
        <line x1="90" y1="490" x2="730" y2="490" stroke="#0284c7" strokeOpacity="0.2" strokeWidth="1" />
      </g>

      {/* ===================================================================== */}
      {/* 11. FRONT ARRESTMENT KNOB (হাতল - Directly Interactive!)              */}
      {/* ===================================================================== */}
      <g
        transform={`translate(${CX}, 598)`}
        style={{ opacity: op('knob'), transition: 'opacity 320ms ease' }}
        filter={spotlight === 'knob' ? 'url(#spotlightGlow)' : undefined}
        className="cursor-pointer group"
        onClick={onToggleKnob}
        role="button"
        tabIndex={0}
        aria-label={isKnobOn ? 'হাতল বন্ধ করুন' : 'হাতল চালু করুন'}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleKnob();
          }
        }}
      >
        {/* Escutcheon Brass Plate */}
        <circle cx="0" cy="0" r="28" fill="#1e0c05" stroke="url(#brassHorizontal)" strokeWidth="2.5" />
        {/* OFF / ON Indicator Labels */}
        <text
          x="-46"
          y="4"
          textAnchor="end"
          fontSize="11"
          fontWeight="600"
          fill={!isKnobOn ? '#f59e0b' : '#94a3b8'}
          fontFamily="Hind Siliguri, sans-serif"
        >
          বন্ধ
        </text>
        <text
          x="46"
          y="4"
          textAnchor="start"
          fontSize="11"
          fontWeight="600"
          fill={isKnobOn ? '#34d399' : '#94a3b8'}
          fontFamily="Hind Siliguri, sans-serif"
        >
          চালু
        </text>

        {/* Rotating Knurled Wheel */}
        <g ref={refs.knobWheelGroup}>
          <circle cx="0" cy="0" r="21" fill="url(#brassVertical)" stroke="#78350f" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="14" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.2" />
          {/* Knurling notches */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={Math.cos(angle) * 15}
                y1={Math.sin(angle) * 15}
                x2={Math.cos(angle) * 20.5}
                y2={Math.sin(angle) * 20.5}
                stroke="#451a03"
                strokeWidth="1.5"
              />
            );
          })}
          {/* Pointer bar on knob face */}
          <rect x="-2.2" y="-12" width="4.4" height="12" rx="1.5" fill={isKnobOn ? '#34d399' : '#f59e0b'} />
          <circle cx="0" cy="0" r="3.2" fill="#fde68a" />
        </g>
      </g>
    </svg>
  );
};
