import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Property, SiteSettings } from '../types';
import { buildWhatsAppUrl, formatCurrencyBRL, getPurposeLabel, getSafeHref } from '../utils/formatters';
import { deriveRegionalPresence } from '../utils/regionalPresence';
import { prefetchRoute } from '../App';

interface HeroSlide {
  id: string;
  imageUrl: string;
  alt: string;
  property?: Property;
}

interface HeroShowcaseProps {
  settings: SiteSettings;
  properties: Property[];
}

/**
 * Full-hero continuous 60fps GPU motion showcase:
 * - Continuous Ken Burns architectural camera drift + dynamic property slideshow
 * - Multi-plane scroll parallax + desktop pointer depth parallax (0 React re-renders)
 * - Animated golden-hour sunbeam sweep & glass glint + progress bar indicator
 */
export function HeroShowcase({ settings, properties }: HeroShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgParallaxRef = useRef<HTMLDivElement>(null);
  const lightParallaxRef = useRef<HTMLDivElement>(null);
  const fgParallaxRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const regionalPresence = useMemo(
    () => deriveRegionalPresence(properties, [], settings),
    [properties, settings]
  );

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, Bia! Gostaria de conversar sobre imóveis em ${regionalPresence.inlineSummary}.`
  );

  // Build slides dynamically from registered published properties
  const slides: HeroSlide[] = useMemo(() => {
    const withPhotos = properties.filter(
      (p) => p.status !== 'rascunho' && Array.isArray(p.images) && p.images.length > 0
    );

    if (withPhotos.length === 0) {
      return [
        {
          id: 'default-hero',
          imageUrl: getSafeHref(settings.heroImageUrl),
          alt: settings.brandName,
        },
      ];
    }

    const ordered = [
      ...withPhotos.filter((p) => p.featured),
      ...withPhotos.filter((p) => !p.featured),
    ];

    const collected: HeroSlide[] = [];
    const seenUrls = new Set<string>();

    if (ordered.length === 1) {
      const prop = ordered[0];
      const sortedImgs = [...prop.images].sort((a, b) => {
        if (a.isCover !== b.isCover) return a.isCover ? -1 : 1;
        return a.order - b.order;
      });
      for (const img of sortedImgs.slice(0, 6)) {
        const safeUrl = getSafeHref(img.url);
        if (safeUrl && !seenUrls.has(safeUrl)) {
          seenUrls.add(safeUrl);
          collected.push({
            id: `${prop.id}-${collected.length}`,
            imageUrl: safeUrl,
            alt: img.alt || prop.title,
            property: prop,
          });
        }
      }
    } else {
      for (const prop of ordered.slice(0, 10)) {
        const cover =
          prop.images.find((img) => img.isCover) ||
          [...prop.images].sort((a, b) => a.order - b.order)[0];
        if (!cover) continue;
        const safeUrl = getSafeHref(cover.url);
        if (safeUrl && !seenUrls.has(safeUrl)) {
          seenUrls.add(safeUrl);
          collected.push({
            id: prop.id,
            imageUrl: safeUrl,
            alt: cover.alt || prop.title,
            property: prop,
          });
        }
      }
    }

    if (collected.length === 0) {
      return [
        {
          id: 'default-hero',
          imageUrl: getSafeHref(settings.heroImageUrl),
          alt: settings.brandName,
        },
      ];
    }

    return collected;
  }, [properties, settings.brandName, settings.heroImageUrl]);

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, slides.length]);

  // Auto-advance slideshow smoothly
  useEffect(() => {
    if (slides.length <= 1 || paused) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        setActiveIndex((prev) => (prev + 1) % slides.length);
      }
    }, 5200);

    return () => window.clearInterval(timer);
  }, [slides.length, paused]);

  // Preload next slide image so transitions have zero flicker
  useEffect(() => {
    if (slides.length <= 1) return;
    const nextSlide = slides[(activeIndex + 1) % slides.length];
    if (nextSlide?.imageUrl) {
      const preloadImg = new Image();
      preloadImg.decoding = 'async';
      preloadImg.referrerPolicy = 'no-referrer';
      preloadImg.src = nextSlide.imageUrl;
    }
  }, [activeIndex, slides]);

  // Combined Multi-Plane Scroll + Subtle Pointer Depth Parallax (0 React re-renders)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const finePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;

    let rafId = 0;
    let ticking = false;
    let targetPx = 0;
    let targetPy = 0;

    const applyTransforms = () => {
      ticking = false;
      const section = sectionRef.current;
      if (!section) return;

      const scrollY = window.scrollY;
      const height = section.offsetHeight || 760;

      if (scrollY > height + 140) return;

      const clamped = Math.max(0, Math.min(scrollY, height));
      const bgY = clamped * 0.34 + targetPy * -10;
      const bgX = targetPx * -10;
      const lightY = clamped * 0.2 + targetPy * 14;
      const lightX = targetPx * 14;
      const fgY = clamped * 0.14;
      const fgOpacity = Math.max(0.12, 1 - clamped / (height * 0.92));

      if (bgParallaxRef.current) {
        bgParallaxRef.current.style.transform = `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0)`;
      }
      if (lightParallaxRef.current) {
        lightParallaxRef.current.style.transform = `translate3d(${lightX.toFixed(1)}px, ${lightY.toFixed(1)}px, 0)`;
      }
      if (fgParallaxRef.current) {
        fgParallaxRef.current.style.transform = `translate3d(0, ${fgY.toFixed(1)}px, 0)`;
        fgParallaxRef.current.style.opacity = fgOpacity.toFixed(3);
      }
    };

    const scheduleUpdate = () => {
      if (!ticking) {
        ticking = true;
        rafId = window.requestAnimationFrame(applyTransforms);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!finePointer || document.hidden) return;
      const height = sectionRef.current?.offsetHeight || 760;
      if (window.scrollY > height + 120) return;
      targetPx = (e.clientX / window.innerWidth - 0.5) * 2;
      targetPy = (e.clientY / window.innerHeight - 0.5) * 2;
      scheduleUpdate();
    };

    applyTransforms();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    if (finePointer) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      if (finePointer) {
        window.removeEventListener('pointermove', onPointerMove);
      }
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const currentSlide = slides[activeIndex] || slides[0];
  const hasMultipleSlides = slides.length > 1;
  const nextIndex = (activeIndex + 1) % slides.length;
  const prevIndex = (activeIndex - 1 + slides.length) % slides.length;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      ref={sectionRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative min-h-[560px] sm:min-h-[84vh] md:min-h-[94vh] flex items-end pb-24 sm:pb-28 md:pb-36 pt-28 overflow-hidden bg-[#001F3D]"
    >
      {/* Plane 1: Parallax Background Media Slideshow with Continuous Camera Drift */}
      <div
        ref={bgParallaxRef}
        style={{ willChange: 'transform' }}
        className="absolute -inset-y-[12%] -inset-x-[3%] pointer-events-none"
      >
        {slides.map((slide, idx) => {
          // Virtualize DOM: only keep active, previous, and next slides mounted for zero lag
          const shouldMount =
            idx === activeIndex || idx === nextIndex || idx === prevIndex || slides.length <= 3;
          if (!shouldMount) return null;

          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              <img
                src={slide.imageUrl}
                alt={slide.alt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={idx === 0 ? 'high' : 'auto'}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover opacity-85 ${
                  isActive
                    ? 'hero-drift-active'
                    : 'scale-[1.09] transition-transform duration-1000 ease-out'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Plane 2: Moving Atmospheric Light Sweep + Architectural Glass Reflection */}
      <div
        ref={lightParallaxRef}
        aria-hidden="true"
        style={{ willChange: 'transform' }}
        className="absolute -inset-y-[8%] -inset-x-[4%] z-10 pointer-events-none overflow-hidden"
      >
        <div className="w-full h-full bg-gradient-to-t from-[#001F3D]/95 via-[#001F3D]/42 to-[#001F3D]/58" />
        <div className="hero-light-sweep absolute inset-0 bg-[radial-gradient(ellipse_at_72%_24%,rgba(248,220,191,0.22)_0%,transparent_58%)]" />
        <div className="hero-glass-shimmer absolute inset-y-0 left-1/4 w-1/2 bg-[linear-gradient(90deg,transparent_0%,rgba(175,193,208,0.09)_50%,transparent_100%)]" />
      </div>

      {/* Plane 3: Foreground Parallax Editorial Content + Live Property Link */}
      <div
        ref={fgParallaxRef}
        style={{ willChange: 'transform, opacity' }}
        className="relative z-20 max-w-[1440px] w-full mx-auto px-5 md:px-10"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 lg:gap-10">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.24em] text-[#F8DCBF] mb-4 sm:mb-5">
              {regionalPresence.locationLabels.join('  ·  ')}
            </p>
            <h1 className="font-serif text-[clamp(2.35rem,5vw,4.6rem)] leading-[1.06] text-white font-normal text-balance">
              {settings.heroTitle}
            </h1>
            <p className="mt-4 sm:mt-5 text-base md:text-lg text-[#AFC1D0] max-w-xl leading-relaxed">
              {settings.heroSubtitle}
            </p>
            <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/imoveis"
                onMouseEnter={() => prefetchRoute('/imoveis')}
                onTouchStart={() => prefetchRoute('/imoveis')}
                className="min-h-[48px] px-7 py-3.5 rounded-full bg-[#F8DCBF] text-[#001F3D] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-white active:scale-[0.98] transition-[background-color,color,transform] duration-150 inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
              >
                <span>Explorar imóveis</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-7 py-3.5 rounded-full border border-[#AFC1D0]/55 bg-[#001F3D]/45 text-white text-xs uppercase tracking-[0.18em] font-medium hover:bg-white hover:text-[#001F3D] active:scale-[0.98] transition-[background-color,color,border-color,transform] duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>Falar com a Bia</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Live Registered Property Showcase Caption & Rounded Slide Controls */}
          {(currentSlide?.property || hasMultipleSlides) && (
            <div className="flex flex-col items-start lg:items-end gap-4 shrink-0">
              {currentSlide?.property && (
                <Link
                  key={currentSlide.property.id}
                  to={`/imovel/${currentSlide.property.slug || currentSlide.property.id}`}
                  onMouseEnter={() => prefetchRoute('/imovel/')}
                  onTouchStart={() => prefetchRoute('/imovel/')}
                  className="group max-w-sm text-left lg:text-right transition-opacity duration-500"
                >
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#D8A790]">
                    {getPurposeLabel(currentSlide.property.purpose)} ·{' '}
                    {currentSlide.property.neighborhood}, {currentSlide.property.city}
                  </p>
                  <p className="font-serif text-xl md:text-2xl text-white mt-1 line-clamp-1 group-hover:text-[#F8DCBF] transition-colors">
                    {currentSlide.property.title}
                  </p>
                  <p className="text-xs text-[#AFC1D0] mt-1 tabular-nums inline-flex items-center gap-1.5">
                    <span>{formatCurrencyBRL(currentSlide.property.price)}</span>
                    {currentSlide.property.purpose === 'aluguel' && <span>/ mês</span>}
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#F8DCBF]" />
                  </p>
                </Link>
              )}

              {hasMultipleSlides && (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" role="tablist" aria-label="Imóveis em exibição">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        aria-label={`Ver slide ${idx + 1}`}
                        aria-selected={idx === activeIndex}
                        onClick={() => setActiveIndex(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          idx === activeIndex
                            ? 'w-7 bg-[#F8DCBF]'
                            : 'w-2.5 bg-[#AFC1D0]/45 hover:bg-white/75'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Foto anterior"
                      className="w-9 h-9 rounded-full border border-[#AFC1D0]/35 bg-[#001F3D]/55 text-white hover:bg-[#F8DCBF] hover:text-[#001F3D] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Próxima foto"
                      className="w-9 h-9 rounded-full border border-[#AFC1D0]/35 bg-[#001F3D]/55 text-white hover:bg-[#F8DCBF] hover:text-[#001F3D] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Subtle Floating Scroll Horizon Cue */}
      <div
        aria-hidden="true"
        className="hero-float-cue hidden md:flex items-center gap-2.5 absolute bottom-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none text-[10px] uppercase tracking-[0.26em] text-[#AFC1D0]/80"
      >
        <span className="w-6 h-px bg-gradient-to-r from-transparent to-[#D8A790]" />
        <span>Explore</span>
        <span className="w-6 h-px bg-gradient-to-l from-transparent to-[#D8A790]" />
      </div>
    </section>
  );
}
