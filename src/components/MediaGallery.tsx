import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { MediaItem } from '../types';
import { getSafeHref } from '../utils/formatters';

export function MediaGallery({
  images,
  title,
}: {
  images: MediaItem[];
  title: string;
}) {
  const ordered = [...images].sort((a, b) => {
    if (a.isCover && !b.isCover) return -1;
    if (!a.isCover && b.isCover) return 1;
    return a.order - b.order;
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const safeIndex = ordered.length > 0 ? activeIndex % ordered.length : 0;
  const current = ordered[safeIndex];

  const goPrev = () => {
    if (ordered.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + ordered.length) % ordered.length);
  };

  const goNext = () => {
    if (ordered.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % ordered.length);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta > 0) goPrev();
      else goNext();
    }
    touchStartX.current = null;
  };

  if (ordered.length === 0) {
    return (
      <div className="aspect-[16/10] rounded-3xl bg-[#001F3D] border border-[#DCE3EA] flex items-center justify-center p-8 text-center">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#D8A790] mb-2">Galeria</p>
          <p className="font-serif text-2xl text-[#F8DCBF]">{title}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[16/10] rounded-3xl bg-[#001F3D] overflow-hidden border border-[#DCE3EA] group select-none"
      >
        <img
          key={current.url}
          src={getSafeHref(current.url)}
          alt={current.alt || title}
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover animate-gallery-in"
        />

        {/* Controls */}
        {ordered.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Foto anterior"
              onClick={goPrev}
              className="absolute left-3 md:left-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#001F3D]/70 hover:bg-[#CB8E7E] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Próxima foto"
              onClick={goNext}
              className="absolute right-3 md:right-5 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#001F3D]/70 hover:bg-[#CB8E7E] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
          <span className="rounded-full bg-[#001F3D]/80 text-[#F8DCBF] text-xs px-3.5 py-1.5 tabular-nums">
            {safeIndex + 1} / {ordered.length}
          </span>
          <button
            type="button"
            aria-label="Ampliar fotografia"
            onClick={() => setLightboxOpen(true)}
            className="pointer-events-auto min-h-[40px] px-4 rounded-full bg-[#001F3D]/80 hover:bg-[#CB8E7E] text-white text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Ampliar</span>
          </button>
        </div>
      </div>

      {/* Thumbnails */}
      {ordered.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {ordered.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative w-24 md:w-28 aspect-[4/3] rounded-2xl shrink-0 overflow-hidden border transition-[opacity,border-color] duration-150 cursor-pointer ${
                idx === safeIndex
                  ? 'border-[#CB8E7E] ring-2 ring-[#CB8E7E]/45 opacity-100'
                  : 'border-[#DCE3EA] opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={getSafeHref(item.url)}
                alt={item.alt || `${title} - foto ${idx + 1}`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-50 bg-[#001F3D]/96 text-white flex flex-col justify-between p-4 md:p-8 animate-gallery-in"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="text-xs uppercase tracking-[0.18em] text-[#AFC1D0] tabular-nums">
              {title} · {safeIndex + 1} / {ordered.length}
            </div>
            <button
              type="button"
              aria-label="Fechar ampliação"
              onClick={() => setLightboxOpen(false)}
              className="w-11 h-11 rounded-full flex items-center justify-center border border-[#AFC1D0]/35 hover:bg-[#F8DCBF] hover:text-[#001F3D] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
            <img
              key={`lb-${current.url}`}
              src={getSafeHref(current.url)}
              alt={current.alt || title}
              referrerPolicy="no-referrer"
              className="max-h-[82vh] max-w-full rounded-2xl object-contain animate-gallery-in"
            />
            {ordered.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Anterior"
                  onClick={goPrev}
                  className="absolute left-2 md:left-6 w-12 h-12 rounded-full bg-[#001F3D]/70 border border-[#AFC1D0]/30 hover:bg-[#F8DCBF] hover:text-[#001F3D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  aria-label="Próxima"
                  onClick={goNext}
                  className="absolute right-2 md:right-6 w-12 h-12 rounded-full bg-[#001F3D]/70 border border-[#AFC1D0]/30 hover:bg-[#F8DCBF] hover:text-[#001F3D] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {current.alt && (
            <p className="text-center text-xs text-[#AFC1D0]">{current.alt}</p>
          )}
        </div>
      )}
    </div>
  );
}
