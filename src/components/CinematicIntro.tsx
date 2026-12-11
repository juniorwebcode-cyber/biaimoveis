import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface CinematicIntroProps {
  forceOpen?: boolean;
  onComplete: () => void;
}

/**
 * 6-second pure GPU-composited realistic architectural intro.
 * Choreographs a live architectural villa drawing transitioning into warm
 * interior & glass illumination, followed by free monumental typography
 * (zero enclosing square, box, or circle).
 */
export function CinematicIntro({ forceOpen = false, onComplete }: CinematicIntroProps) {
  const { regionalPresence } = useApp();
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced && !forceOpen) {
      onComplete();
      return;
    }

    // Exact 6.0s cinematic timeline (smooth 600ms dissolve starting at 5.4s)
    const fadeTimer = window.setTimeout(() => {
      setExiting(true);
    }, 5400);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 6000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExiting(true);
        window.setTimeout(onComplete, 380);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [forceOpen, onComplete]);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onComplete, 380);
  };

  return (
    <div
      role="dialog"
      aria-label="Apresentação cinematográfica Bia Luft Imóveis"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#090A0C] text-white select-none transition-opacity duration-600 ease-out ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Realistic Architectural Atmosphere Backdrop with 6s slow cinema push-in */}
      <img
        src="/src/assets/images/hero_architecture_1796994318915.jpg"
        alt=""
        aria-hidden="true"
        decoding="async"
        fetchPriority="high"
        className="intro-bg-zoom absolute inset-0 w-full h-full object-cover opacity-[0.26] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="intro-ambient-light absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(212,180,131,0.22)_0%,rgba(10,11,13,0.72)_54%,#090A0C_100%)] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#090A0C] via-[#090A0C]/68 to-transparent pointer-events-none"
      />

      {/* Open, Unboxed Centerpiece Stage — Zero Squares, Zero Circles */}
      <div className="relative z-10 w-full max-w-6xl px-6 flex flex-col items-center justify-center">
        {/* Realistic Multi-Layered Architectural Residence Drawing */}
        <svg
          viewBox="0 0 920 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full max-w-[840px] h-auto overflow-visible"
          aria-hidden="true"
        >
          <defs>
            {/* Open-ended horizon lines fading smoothly to zero on both sides */}
            <linearGradient id="horizonFade" x1="0" y1="0" x2="920" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D4B483" stopOpacity="0" />
              <stop offset="16%" stopColor="#D4B483" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#F8F7F4" stopOpacity="0.92" />
              <stop offset="84%" stopColor="#D4B483" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#D4B483" stopOpacity="0" />
            </linearGradient>

            {/* Realistic golden-hour warm interior room illumination */}
            <linearGradient id="warmInterior" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F1D6AA" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#C99E64" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#090A0C" stopOpacity="0.06" />
            </linearGradient>

            {/* Architectural ceiling indirect cove light */}
            <linearGradient id="ceilingGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF5E1" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#D4B483" stopOpacity="0" />
            </linearGradient>

            {/* Specular panoramic glass reflection */}
            <linearGradient id="glassSheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.26" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#D4B483" stopOpacity="0.16" />
            </linearGradient>

            {/* Infinity reflecting pool water shimmer */}
            <linearGradient id="poolGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D4B483" stopOpacity="0" />
              <stop offset="30%" stopColor="#D4B483" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#F8F7F4" stopOpacity="0.16" />
              <stop offset="70%" stopColor="#D4B483" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#D4B483" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Phase 3: Realistic Warm Interior & Pool Reflection Fill */}
          <g className="intro-interior-glow">
            {/* Upper pavilion glass bay & indirect ceiling light */}
            <polygon points="232,74 562,74 562,142 232,142" fill="url(#warmInterior)" />
            <rect x="236" y="74" width="322" height="12" fill="url(#ceilingGlow)" />
            <polygon points="232,74 378,74 316,142 232,142" fill="url(#glassSheen)" />

            {/* Double-height ground living gallery */}
            <polygon points="274,154 662,154 662,240 274,240" fill="url(#warmInterior)" />
            <rect x="278" y="154" width="380" height="16" fill="url(#ceilingGlow)" />
            <polygon points="392,154 516,154 452,240 328,240" fill="url(#glassSheen)" />

            {/* Infinity reflecting pool ambient shimmer */}
            <polygon points="105,248 795,248 845,274 60,274" fill="url(#poolGlow)" />
          </g>

          {/* Phase 1 & 2: Precision Architectural Line Drawing */}
          {/* 1. Open architectural ground datum fading freely outward */}
          <line
            x1="15"
            y1="240"
            x2="905"
            y2="240"
            stroke="url(#horizonFade)"
            strokeWidth="1.25"
            className="intro-draw intro-draw-1"
          />

          {/* 2. Sculptural Cantilevered Roof Slab & Warm Timber Soffit */}
          <path
            d="M168 64 L616 64 L636 74 L186 74 Z"
            stroke="#F8F7F4"
            strokeWidth="1.75"
            strokeLinejoin="round"
            className="intro-draw intro-draw-2"
          />
          <line
            x1="196"
            y1="78"
            x2="602"
            y2="78"
            stroke="#D4B483"
            strokeWidth="1.05"
            strokeOpacity="0.88"
            className="intro-draw intro-draw-2"
          />

          {/* 3. Main Volumetric Concrete Masses & Floating Mid-Floor Cantilever */}
          <path
            d="M232 74 L232 142 L148 142 L128 154 L718 154 L738 142 L562 142 L562 74"
            stroke="#F8F7F4"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="intro-draw intro-draw-3"
          />

          {/* 4. Architectural Pergola, Outdoor Terrace & Slender Side Fin */}
          <path
            d="M562 96 L758 96 L772 104 L562 104 M702 104 L702 240 M178 154 L178 240"
            stroke="#D4B483"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="intro-draw intro-draw-4"
          />

          {/* 5. Glass Mullions, Vertical Brise-Soleil & Structural Columns */}
          <path
            d="M274 154 L274 240 M325 74 L325 142 M412 74 L412 142 M496 74 L496 142 M386 154 L386 240 M492 154 L492 240 M596 154 L596 240 M662 154 L662 240"
            stroke="#F8F7F4"
            strokeOpacity="0.84"
            strokeWidth="1.15"
            strokeLinecap="round"
            className="intro-draw intro-draw-5"
          />

          {/* 6. Floating Courtyard Steps, Upper Terrace Railing & Pool Horizon Lines */}
          <path
            d="M156 130 L232 130 M562 130 L724 130 M112 248 L808 248 M192 259 L698 259 M288 269 L598 269"
            stroke="#D4B483"
            strokeOpacity="0.72"
            strokeWidth="1.1"
            strokeLinecap="round"
            className="intro-draw intro-draw-6"
          />

          {/* 7. Subtle Minimalist Architectural Landscape Silhouettes */}
          <path
            d="M88 240 V192 M88 214 L76 202 M88 206 L100 194 M818 240 V182 M818 212 L804 198 M818 200 L832 186"
            stroke="#D4B483"
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeLinecap="round"
            className="intro-draw intro-draw-6"
          />
        </svg>

        {/* Monumental Site Name Written Large & Completely Free (Zero Square, Zero Circle, Zero Box) */}
        <div className="mt-7 md:mt-9 text-center">
          <div className="overflow-hidden py-1">
            <h1 className="intro-name-write font-serif text-[clamp(3.3rem,10.5vw,8rem)] leading-[0.94] tracking-[0.07em] font-normal text-white">
              BIA LUFT
            </h1>
          </div>

          <div className="intro-subtitle-fade mt-3.5 md:mt-5 flex flex-col items-center gap-2">
            <p className="text-xs md:text-lg tracking-[0.6em] text-[#D4B483] uppercase font-medium pl-[0.6em]">
              Imóveis
            </p>
            <p className="text-[11px] md:text-xs tracking-[0.3em] text-white/60 uppercase mt-1">
              {regionalPresence.locationLabels.slice(0, 3).join(' · ')}
            </p>
          </div>
        </div>
      </div>

      {/* Subtle rounded skip action */}
      <button
        type="button"
        onClick={handleSkip}
        className="fixed bottom-6 right-6 z-20 min-h-[42px] px-5 rounded-full border border-white/25 bg-white/8 text-white/85 hover:bg-white hover:text-[#141517] text-[11px] uppercase tracking-[0.18em] inline-flex items-center gap-2 transition-colors cursor-pointer"
      >
        <span>Entrar no site</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
